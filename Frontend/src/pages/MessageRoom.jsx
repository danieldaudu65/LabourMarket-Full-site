import { useEffect, useState, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import ClipLoader from "react-spinners/ClipLoader";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { API_URL } from "../confiq";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import MessageHeader from "../components/MessageHeader";
import MessageInput from "../components/MessageInput";
import MessageBubble from "../components/MessageBubble";
import { defaultimage, lock } from "../assets";
import ModalWrapper from "../components/modalParent";

const MessageRoom = ({ embedded = false }) => {
  const { conversationId } = useParams();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const chatEndRef = useRef(null);
  const socketRef = useRef(null);

  const location = useLocation();
  const { receiver_id, receiver_img, receiver_name, free_msg_count, conv_type } = location.state || {};
  const receiverId = receiver_id || new URLSearchParams(location.search).get("receiver");

  const user = JSON.parse(localStorage.getItem("user"));
  const userSub = JSON.parse(localStorage.getItem("user_sub"));

  const subId = userSub?._id || null;

  const navigate = useNavigate();

  // ✅ Scroll to bottom when new messages arrive
  useEffect(() => {
    const timeout = setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100); // slight delay ensures DOM updated
    return () => clearTimeout(timeout);
  }, [messages]);


  // ✅ Fetch conversation messages
  useEffect(() => {
    const fetchMessages = async () => {
      console.log("📦 Fetching messages for conversation:", conversationId);
      try {
        const token = localStorage.getItem("token");
        const { ok, data } = await apiRequest(
          `/user_chat/get_messages`,
          "POST",
          { conversation_id: conversationId },
          token
        );

        console.log("📬 Message fetch response:", data);

        if (ok && data.status === "ok") {
          setMessages(data.messages || []);
        } else {
          console.warn("⚠️ Message fetch failed:", data.msg);
          setError(data.msg || "Failed to load messages");
        }
      } catch (err) {
        console.error("❌ Error fetching messages:", err);
        setError("Something went wrong while fetching messages.");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [conversationId]);

  // ✅ Socket setup
  useEffect(() => {
    const socket = io(API_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("✅ Connected to socket:", socket.id);
      socket.emit("join-room", {
        conversation_id: conversationId,
        username: user?.fullname || "user",
      });
    });

    socket.on("connect_error", (err) => {
      console.error("❌ Socket connection error:", err.message);
    });

    socket.on("disconnect", (reason) => {
      console.warn("⚠️ Socket disconnected:", reason);
    });

    // ✅ Listen for incoming messages from backend
    socket.on("new-message", (msg) => {
      console.log("💬 New incoming message:", msg);
      setMessages((prev) => [...prev, msg]);
    });

    // Listen for message send response from backend



    return () => {
      socket.disconnect();
      socket.off();
    };
  }, [conversationId, user?.fullname]);

  //  Handle send
  //  Handle send
  const handleSend = async () => {
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const token = localStorage.getItem("token");
      const socket = socketRef.current;

      if (!receiverId) {
        toast.error("Receiver ID missing");
        setSending(false);
        return;
      }

      let canSend = true;

      if (!userSub || !userSub.is_active) {

        const { ok, data } = await apiRequest(
          "/user_chat/check_convers",
          "POST",
          {
            receiver_id,
            receiver_name,
            receiver_img,
            conv_type,

          },
          token
        );

        if (!ok || data.status !== "ok") {
          setShowSubscriptionModal(true);

          toast.error(data.msg || "Could not verify conversation");
          setSending(false);
          return;
        }

        if (data.free_msg_count === 0) {
          setShowSubscriptionModal(true);
          setSending(false);
          return;
        }
      }

      if (canSend) {


        //  Prepare message
        const messageObj = {
          token,
          conversation_id: conversationId,
          sender_name: user?.fullname || "Unknown",
          sender_id: user?._id,
          sender_img: user?.profile_img || user?.img_url || defaultimage,
          receiver_id: receiverId,
          message: newMessage,
          msg_type: "text",
          to: "user",
          other_username: receiver_name || "Receiver",
          other_user_img: receiver_img || defaultimage,
          resource_type: "text",
          timestamp: Date.now(),
          free_msg_count: free_msg_count,
        };

        // ✅ Only ONE emit
        socket.emit("send-message", messageObj, (res) => {
          console.log("📬 Server response:", res);
          if (res.status === "ok") {
            // toast.success("Message delivered!");
          } else {
            toast.error(res.msg);
          }
        });

        // Optimistic UI update
        setMessages((prev) => [...prev, messageObj]);
        setNewMessage("");
      }

    } catch (err) {
      console.error("❌ Error sending message:", err);
      toast.error("Error sending message");
    } finally {
      setSending(false);
    }
  };
  // ✅ Handle File Send (using apiRequest)
  const handleFileSend = async (files) => {
    if (!files || files.length === 0) return;

    const token = localStorage.getItem("token");

    // ---- FREE MESSAGE + SUBSCRIPTION CHECK ----
    if (!userSub || !userSub.is_active) {
      const { ok, data } = await fetch(`${API_URL}/user_chat/check_convers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
          From: "user", // ✅ add From header
        },
        body: JSON.stringify({
          receiver_id,
          receiver_name,
          receiver_img,
          conv_type,
        }),
      }).then((res) => res.json());

      if (!ok || data.status !== "ok") {
        // toast.error(data?.msg || "Could not verify conversation");
        setShowSubscriptionModal(true);
        return;
      }

      if (data.free_msg_count === 0) {
        toast.error("You have no free messages left");
        setShowSubscriptionModal(true);
        return;
      }
    }

    // ---- FILE UPLOAD ----
    const formData = new FormData();

    for (let i = 0; i < files.length; i++) {
      formData.append("images", files[i]);
    }

    formData.append("receiver_id", receiverId);
    formData.append("conversation_id", conversationId);
    formData.append("sender_id", user?._id);
    formData.append("sender_name", user?.fullname);
    formData.append("sender_img", user?.img_url || user?.profile_img || defaultimage);

    formData.append("other_username", receiver_name || "Receiver");
    formData.append("other_user_img", receiver_img || defaultimage);

    formData.append(
      "message",
      `${files.length} file${files.length > 1 ? "s" : ""} sent`
    );

    const firstType = files[0]?.type ?? "";
    let resourceType = "raw";
    if (firstType.startsWith("image")) resourceType = "image";
    else if (firstType.startsWith("video")) resourceType = "video";

    formData.append("msg_type", resourceType);
    formData.append("resource_type", resourceType);
    formData.append("msg_file_name", files[0]?.name || "file");
    formData.append("timestamp", Date.now());

    try {
      toast.loading("Uploading file...");

      const res = await fetch(`${API_URL}/user_chat/send_file`, {
        method: "POST",
        body: formData,
        headers: {
          From: "user", // ✅ add From header
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      const data = await res.json();
      toast.dismiss();

      if (data.status === "ok") {
        setMessages((prev) => [...prev, data.message]);
        toast.success("File sent!");
      } else {
        toast.error(data.msg || "Upload failed");
      }
    } catch (err) {
      toast.dismiss();
      console.error(err);
      toast.error("Upload failed");
    }
  };





  // ✅ UI States
  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <ClipLoader size={35} />
      </div>
    );

  if (error) return <p className="text-red-500 text-center">{error}</p>;

  // ✅ Render
  return (
    <>
      <div className="flex flex-col min-h-[80vh] bg-white text-white">
        <MessageHeader
          partner={{
            fullName: receiver_name || "Receiver",
            profileImage: receiver_img || defaultimage,
          }}
        />

        <div id="chat-container" className="flex-1 overflow-y-auto p-4">
          {messages.map((msg, index) => (
            <MessageBubble
              key={index}
              message={msg}
              userId={user?._id}
              userImage={user?.img_url || user?.profile_img}
              partner={{
                fullName: receiver_name || "Receiver",
                profileImage: receiver_img || defaultimage,
              }}
            />
          ))}
          <div ref={chatEndRef} />
        </div>

        <MessageInput
          newMessage={newMessage}
          setNewMessage={setNewMessage}
          handleSendMessage={handleSend}
          sending={sending}
          img_url={user?.img_url || user?.profile_img}
          handleFileSend={handleFileSend}
        />


      </div>

      {/* Subscription modal */}
      {showSubscriptionModal && (
        <ModalWrapper isOpen onClose={() => setShowSubscriptionModal(false)}>
          <div className="fixed inset-0 bg-black/50 bg-opacity-50 rounded-2xl flex justify-center items-center z-50">
            <div className="bg-white text-gray-800 rounded-2xl max-w-sm w-full shadow-xl">
              <img src={lock} className="flex justify-center items-center m-auto my-4" alt="" />
              <h2 className="text-lg text-center font-semibold mb-3">
                Access Restricted
              </h2>
              <p className="text-sm mb-4 font-light p-6 text-gray-600">
                You need a subscription to view contact details or start a chat.
                Choose a plan that fits you best – starting from just{" "}
                <span className="font-semibold">₦500/week.</span>
              </p>

              <ul className="text-sm text-gray-700 px-6 pl-12 font-light list-disc mb-5">
                <li>Access to trusted artisans near you</li>
                <li>Get direct phone numbers for calls</li>
                <li>Access job postings near you</li>
                <li>Add social media links</li>
              </ul>

              <div className="flex mt-4">
                <button
                  onClick={() => setShowSubscriptionModal(false)}
                  className="px-4 py-2 border w-1/2 border-gray-300 text-gray-600 rounded-bl-2xl hover:bg-gray-100"
                >
                  No
                </button>
                <button
                  onClick={() => navigate("/artisan/subscription")}
                  className="px-4 py-2 text-blue-600 w-1/2 border border-gray-300 rounded-br-2xl hover:bg-blue-700"
                >
                  View Plans
                </button>
              </div>
            </div>
          </div>
        </ModalWrapper>
      )}
    </>
  );
};

export default MessageRoom;
