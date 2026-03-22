import React from "react";
import { is_block } from "../assets";
import { Link } from "react-router-dom";

const BlockComponent = ({ is_blocked, is_banned }) => {
  const title = is_banned
    ? "Your Account Has Been Permanently Banned"
    : "Your Account Has Been Temporarily Blocked";

  const description = is_banned
    ? "We've permanently banned your account due to multiple or severe violations of our community guidelines."
    : "We've temporarily blocked your account due to a violation of our community guidelines.";

  return (
    <div className="flex flex-col items-center justify-center  bg-gray-50 p-6 text-gray-800">
      <img
        src={is_block}
        alt="Account Blocked"
        className="w-44 mb-6 object-contain"
      />

      <div className="max-w-md text-center bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-xl font-bold text-red-600 mb-3">{title}</h2>
        <p className="mb-4">{description}</p>

        <p className="mb-6 text-gray-600">
          If you believe this was a mistake or would like to appeal, please use
          the links below for more information and next steps:    
          
        </p>

        <div className="flex flex-col gap-3">
          <Link
            to="/learn-more"
            className="text-blue-600 hover:underline font-medium"
          >
            👉 Learn more
          </Link>

          <Link
            to={`/learn-more/appeal?status=${is_banned ? "ban" : "block"}`}
            className="text-blue-600 hover:underline font-medium"
          >
            👉 Submit an appeal
          </Link>

        </div>

        <p className="mt-6 text-sm text-gray-500">
          Thank you for your understanding,
          <br />
          <span className="font-semibold text-gray-700">
            Labour Market Support Team
          </span>
        </p>
      </div>
    </div>
  );
};

export default BlockComponent;
