import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import JobsMessages from "../components/JobsMessages";
import ServiceMessage from "../components/ServiceMessage";

const MessagePage = () => {
  const [activeTab, setActiveTab] = useState("artisan");
  const navigate = useNavigate();

  useEffect(() => {
    setActiveTab("artisan"); // default tab
  }, []);

  // Handle selecting a conversation
  const handleSelectConversation = (conversationId) => {
    navigate(`/message/${conversationId}`);
  };

  return (
    <>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <h2 className="p-4 font-bold">Messages</h2>

        {/* Top Tabs */}
        <div className="flex justify-center border-b border-gray-200 bg-white shadow-sm">
          <button
            onClick={() => setActiveTab("artisan")}
            className={`px-6 py-3 font-medium ${activeTab === "artisan"
                ? "border-b-4 border-[#F7A900] text-black"
                : "text-gray-600"
              }`}
          >
            Service Requests
          </button>
          <button
            onClick={() => setActiveTab("jobs")}
            className={`px-6 py-3 font-medium ${activeTab === "jobs"
                ? "border-b-4 border-[#F7A900] text-black"
                : "text-gray-600"
              }`}
          >
            Job Applications
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-4">
          {activeTab === "jobs" && (
            <JobsMessages onSelect={handleSelectConversation} />
          )}
          {activeTab === "artisan" && (
            <ServiceMessage onSelect={handleSelectConversation} />
          )}
        </div>
      </div>
    </>
  );
};

export default MessagePage;
