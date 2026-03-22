import React, { useEffect, useState } from "react";
import { apiRequest } from "../utils/api";
import { defaultimage } from "../assets";
import { FaStar } from "react-icons/fa";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Access_Restrict from "./Access_Restrict";
import ModalWrapper from "./modalParent";

const JobsMessages = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subModal, setSubModal] = useState(false);
  const [currentTarget, setCurrentTarget] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  // ✅ Format timestamp nicely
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

    if (isToday)
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    else if (isYesterday) return "Yesterday";
    else if (diffInDays < 7) return "Last week";
    else
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
  };

  // ✅ Fetch all job-related conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const token = localStorage.getItem("token");
        const { ok, data } = await apiRequest(
          "/user_chat/get_conversations",
          "POST",
          { conv_type: "job" },
          token
        );

        if (ok && data.status === "ok") {
          setConversations(data.conversations || []);
        } else {
          console.error(data.msg);
        }
      } catch (err) {
        console.error("Error fetching conversations:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  // ✅ Open chat for a specific job conversation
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
        {
          receiver_id,
          receiver_name,
          receiver_img,
          conv_type: "job", // ✅ Corrected to match job conversations
          sub_id: userSub?._id,
        },
        token
      );

      if (ok && data.status === "ok") {
        navigate(`/message/${data.conversation_id}?receiver=${storedUser._id}`, {
          state: {
            receiver_id,
            receiver_img,
            receiver_name,
            free_msg_count: data.free_msg_count,
            conv_type: "job" 
          },
        });
      } else if (data.msg === "no active subscription found") {
        setSubModal(true);
      } else {
        toast.error(data.msg || "Could not start chat");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error starting conversation");
    }
  };

  // ✅ Open review modal
  const openReviewModal = (artisan) => {
    setCurrentTarget(artisan);
    setRating(0);
    setHoverRating(0);
    setReviewText("");
    setIsModalOpen(true);
  };

  // ✅ Submit review
  const submitReview = async () => {
    if (!rating || !reviewText)
      return toast.error("Please provide rating and comment");
    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      const body = {
        target_id: currentTarget.receiver_id,
        rating,
        review: reviewText,
      };
      const { ok, data } = await apiRequest(
        "/user_review/create_review",
        "POST",
        body,
        token
      );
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

  // ✅ UI
  if (loading) return <p>Loading conversations...</p>;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Job Conversations</h2>

      {conversations.length === 0 ? (
        <p>No conversations available at the moment.</p>
      ) : (
        <ul className="space-y-2">
          {conversations.map((conv) => (
            <li
              key={conv._id}
              onClick={() =>
                handleChat(conv.receiver_id, conv.receiver_img, conv.receiver_name)
              }
              className="relative border flex gap-4 bg-white/30 border-gray-300 rounded-lg p-2 cursor-pointer hover:bg-white/50 transition"
            >
              <img
                src={conv.receiver_img || defaultimage}
                className="w-24 h-24 pr-2 border bg-[#47DA0D] border-gray-100 object-cover"
                alt={conv.receiver_name}
              />
              <div className="my-2 flex-1">
                <p className="font-medium text-gray-800">{conv.receiver_name}</p>
                <p className="text-[#0C67CD] text-sm">
                  {conv.lastest_msg?.latest_message_timestamp
                    ? new Date(
                      Number(conv.lastest_msg.latest_message_timestamp)
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                    : "—"}
                </p>
                <p className="text-[#4A4A4A] max-w-[200px] truncate">
                  {conv.lastest_msg?.latest_message || "No messages yet"}
                </p>
              </div>

              <div className="absolute top-1 right-1 flex items-center gap-2">
                <div
                  className="bg-[#FFF0CE] flex gap-1 p-2 rounded-sm items-center cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation(); // prevent triggering handleChat
                    openReviewModal(conv);
                  }}
                >
                  <FaStar className="text-sm text-[#F0A80C]" />
                  <p className="text-sm text-[#F0A80C]">Rate</p>
                </div>
                <div className="text-sm text-gray-600">
                  {conv.lastest_msg?.latest_message_timestamp
                    ? formatChatTime(conv.lastest_msg.latest_message_timestamp)
                    : "—"}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Subscription Modal */}
      <ModalWrapper isOpen={subModal} onClose={() => setSubModal(false)}>
        <Access_Restrict
          onClose={() => setSubModal(false)}
          onNext={() => navigate('/artisan/subscription')}
        />
      </ModalWrapper>
    </div>
  );
};

export default JobsMessages;