import React, { useRef } from "react";
import { defaultimage, file, send } from "../assets";

const MessageInput = ({
  newMessage,
  setNewMessage,
  handleSendMessage,
  handleFileSend,
  img_url,
}) => {
  const fileInputRef = useRef(null);
  const handleFileChange = (e) => {
    const files = e.target.files;
    console.log("FILES SELECTED:", files);
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        console.log(files[i].name, files[i].type, files[i].size);
      }
      handleFileSend(files);
      e.target.value = "";
    }
  };


  return (
    <div className="p-4 px-6 bg-white border-t border-gray-300">
      <div className="flex items-center bg-white rounded-lg gap-2">
        <img
          src={img_url || defaultimage}
          className="w-8 h-8 rounded-full"
          alt="profile"
        />

        <input
          type="text"
          className="flex-1 px-3 bg-[#F7F5F5] placeholder:text-black/80 text-sm py-3 text-black/70 rounded-xl outline-gray-300"
          placeholder="Type here..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && newMessage.trim()) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
        />

        {/* 📎 File Upload */}
        <label className="cursor-pointer">
          <img src={file} className="w-6 mr-1" alt="attach" />
          <input
            type="file"
            onChange={handleFileChange}
            ref={fileInputRef}
            className="hidden"
            multiple // ✅ allows multiple files at once
          />
        </label>

        {/* 🚀 Send Button */}
        <div
          onClick={handleSendMessage}
          className="cursor-pointer hover:opacity-80 transition"
        >
          <img src={send} alt="send" className="w-6" />
        </div>
      </div>
    </div>
  );
};

export default MessageInput;
