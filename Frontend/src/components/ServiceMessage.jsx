import { useEffect, useState } from "react";
import { apiRequest } from "../utils/api";
import { FaStar } from "react-icons/fa";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { defaultimage } from "../assets";
import ModalWrapper from "./modalParent";
import { FaRegStar } from "react-icons/fa6";
import Access_Restrict from "./Access_Restrict";

const ArtisansPage = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // ⭐ Modal & rating states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTarget, setCurrentTarget] = useState(null); // artisan being rated
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subModal, setSubModal] = useState(false);

  const formatChatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(Number(timestamp));
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();
    const diffInTime = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInTime / (1000 * 3600 * 24));
    if (isToday) return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
    else if (isYesterday) return "Yesterday";
    else if (diffInDays < 7) return "Last week";
    else return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };


  // Conversation created timestamp

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const token = localStorage.getItem("token");
        const { ok, data } = await apiRequest(
          "/user_chat/get_conversations",
          "POST",
          { conv_type: "artisan" },
          token
        );
        if (ok && data.status === "ok") setConversations(data.conversations || []);
        else setError(data.msg || "Failed to load artisan conversations");
      } catch (err) {
        console.error(err);
        setError("Something went wrong while fetching artisan conversations.");
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  const handleChat = async (receiver_id, receiver_img, receiver_name) => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (!storedUser) return toast.error("User not found");
      const userSub = JSON.parse(localStorage.getItem("user_sub"));
      const token = localStorage.getItem("token");
      if (!token) return toast.error("Please log in first");
      const { ok, data } = await apiRequest(
        "/user_chat/check_convers",
        "POST",
        { receiver_id, receiver_name, receiver_img, conv_type: "artisan", sub_id: userSub?._id },
        token
      );
      if (ok && data.status === "ok") {
        navigate(`/message/${data.conversation_id}?receiver=${storedUser._id}`, {
          state: { receiver_id, receiver_img, receiver_name, free_msg_count: data.free_msg_count, conv_type: "artisan" }
        });
      }
      else if (data.msg === "no active subscription found") {
        setSubModal(true)
      }
      else toast.error(data.msg || "Could not start chat");
    } catch (err) {
      console.error(err);
      toast.error("Error starting conversation");
    }
  };

  const openReviewModal = (artisan) => {
    setCurrentTarget(artisan);
    setRating(0);
    setHoverRating(0);
    setReviewText("");
    setIsModalOpen(true);
  };

  const submitReview = async () => {
    if (!rating || !reviewText) return toast.error("Please provide rating and comment");
    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      const body = {
        target_id: currentTarget.receiver_id,
        rating,
        review: reviewText
      };
      const { ok, data } = await apiRequest("/user_review/create_review", "POST", body, token);
      if (ok && data.status === "ok") {
        toast.success("Review successfully submitted");
        setCurrentTarget(null);
        setRating(0);
        setHoverRating(0);
        setReviewText("");

        setIsModalOpen(false);
      } else toast.error(data.msg || "Failed to submit review");
    } catch (err) {
      console.error(err);
      toast.error("Error submitting review");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Loading artisan conversations...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div>
      {conversations.length === 0 ? (
        <p>No artisan conversations found</p>
      ) : (
        <ul className="space-y-2">
          {conversations.map((conv) => (
            <li
              key={conv._id}
              onClick={() => handleChat(conv.receiver_id, conv.receiver_img, conv.receiver_name)} // ✅ Add this

              className="relative border flex gap-4 bg-white/30 border-gray-300 rounded-lg p-2"
            >
              <img
                src={conv.receiver_img || defaultimage}
                className="w-24 h-24 pr-3 border bg-orange-300 border-gray-100"
                alt={conv.receiver_name}
              />
              <div className="my-2 flex-1">
                <p className="text">{conv.receiver_name}</p>
                <p className="text-[#0C67CD] text-sm">
                  {new Date(Number(conv.timestamp)).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </p>
                <p className="text-[#4A4A4A]">{conv.lastest_msg?.latest_message || "No messages yet"}</p>
              </div>

              <div className="absolute top-1 right-1 flex items-center gap-2">
                {(() => {
                  const createdAt = Number(conv.timestamp || conv.created_at);
                  const isOlderThan24h = createdAt && (Date.now() - createdAt > 24 * 60 * 60 * 1000);

                  return isOlderThan24h ? (
                    <div
                      className="bg-[#FFF0CE] flex gap-1 p-2 rounded-sm items-center cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        openReviewModal(conv);
                      }}
                    >
                      <FaStar className="text-sm text-[#F0A80C]" />
                      <p className="text-sm text-[#F0A80C]">Rate</p>
                    </div>
                  ) : null;
                })()}

                <div className="text-sm text-gray-600">
                  {conv.lastest_msg?.latest_message_timestamp
                    ? formatChatTime(conv.lastest_msg.latest_message_timestamp)
                    : "—"}
                </div>
              </div>

            </li>
          ))}
        </ul>
      )
      }

      {/* ⭐ Review Modal */}
      <ModalWrapper isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <div className="bg-white/80 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Review</h3>
          <p className="mb-2 text-gray-700">How was {currentTarget?.receiver_name}'s service?</p>

          {/* Star Rating */}
          <div className="flex mb-4">
            {[1, 2, 3, 4, 5].map((star) => {
              const isFilled = star <= (hoverRating || rating);
              return (
                <span
                  key={star}
                  role="button"
                  aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                  className="cursor-pointer text-2xl"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                >

                  {isFilled ? <FaStar className="text-[#FAA307]" /> : <FaRegStar className="text-gray-300" />}
                </span>
              );
            })}
          </div>

          {/* Comment */}
          <textarea
            value={reviewText}
            rows="5"
            onChange={(e) => setReviewText(e.target.value)}
            className="w-full border border-gray-300 bg-white rounded-lg p-2 mb-4"
            placeholder="Additional comments"
          />

          {/* Submit */}
          <button
            onClick={submitReview}
            disabled={submitting}
            className="w-1/2 m-auto flex justify-center  bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-lg transition disabled:opacity-70"
          >
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </ModalWrapper>


      {/* Subscription Modal */}
      <ModalWrapper isOpen={subModal} onClose={() => setSubModal(false)}>
        <Access_Restrict
          onClose={() => setSubModal(false)}
          onNext={() => navigate('/artisan/subscription')}
        />
      </ModalWrapper>
    </div >
  );
};

export default ArtisansPage;
