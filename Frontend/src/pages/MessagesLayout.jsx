import React from "react";
import { Outlet, useParams } from "react-router-dom";
import MessagePage from "./MessagePage"; // left panel
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const MessagesLayout = () => {
  const { conversationId } = useParams();

  return (
    <>
      <Navbar />
      <div className="flex flex-1">
        {/* Left panel */}
        <div className={`w-full md:w-1/3 border-r border-gray-200 
    ${conversationId ? "hidden md:block" : "block"}`}>
          <div className="h-full overflow-y-auto">
            <MessagePage />
          </div>
        </div>

        {/* Right panel */}
        <div className={`flex-1 ${conversationId ? "block" : "hidden md:block"}`}>
          <div className="h-full overflow-y-auto">
            <Outlet />
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default MessagesLayout;
