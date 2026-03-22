import React from 'react';
import { useLocation } from 'react-router-dom';
import { lockk, lockkb } from '../assets';
import { PiChatsBold } from "react-icons/pi";

const Chat = ({ bgColor = "#0C67CD", textColor = "white" }) => {
  const location = useLocation();
  const isSingleJobPage = location.pathname.includes("/single-job");
  const lockIcon = isSingleJobPage ? lockkb : lockk;

  // ✅ Get subscription and user info from localStorage
  const subscription = JSON.parse(localStorage.getItem("user_sub"));
  const user = JSON.parse(localStorage.getItem("user"));

  // ✅ Determine if we should show the lock icon
  const shouldShowLock = !(subscription && subscription.is_active && user);

  return (
    <div
      className="flex items-center cursor-pointer gap-2 lg:gap-4 lg:py-3 lg:px-8 px-5 py-2 rounded-3xl"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      <PiChatsBold className="text-[10px] lg:text-[28px]" />
      <p className="text-[8px] lg:text-[14px] font-medium">Chat</p>

      {/* ✅ Only show lock if subscription or user is missing */}
      {shouldShowLock && (
        <img src={lockIcon} alt="lock" className="w-2 h-2 lg:w-4 lg:h-4" />
      )}
    </div>
  );
};

export default Chat;
