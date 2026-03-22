import React, { useEffect, useState } from "react";
import { editFb, editIg, editX } from "../assets";
import toast from "react-hot-toast";

const SocialLinks = ({ formData, handleChange, onActiveSocialsChange }) => {
  const [plan, setPlan] = useState("Starter");
  const [access, setAccess] = useState({
    facebook: false,
    instagram: false,
    twitter: false,
    portfolio: false,
  });

  useEffect(() => {
    const userSub = JSON.parse(localStorage.getItem("user_sub"));
    setPlan(userSub?.plan?.toLowerCase() || "starter"); // 👈 normalize
  }, []);


  const handleToggle = (key) => {
    setAccess((prev) => {
      if (plan === "starter") {
        toast.error("Upgrade your plan to enable social links!");
        return prev;
      }

      let newState = { ...prev };

      if (plan === "connect") {
        const isCurrentlyOn = prev[key];
        newState = {
          facebook: false,
          instagram: false,
          twitter: false,
          portfolio: false,
        };
        newState[key] = !isCurrentlyOn;
      } else if (plan === "elite") {
        newState[key] = !prev[key];
      }

      // ✅ Correct parent update call
      if (typeof onActiveSocialsChange === "function") {
        onActiveSocialsChange(newState);
      }

      return newState;
    });
  };

  const renderSocialField = (label, key, placeholder, image) => {
    const enabled = access[key];
    const name =
      key === "facebook"
        ? "facebook_profile_url"
        : key === "instagram"
          ? "insta_profile_url"
          : key === "twitter"
            ? "twitter_profile_url"
            : key;

    const value = formData[name] || "";

    return (
      <fieldset className="px-3 pt-2 pb-3 rounded relative border border-gray-300 mb-3">
        <div className="flex gap-2 items-center justify-between">
          <img src={image} alt="" className="w-8 lg:w-12" />
          <input
            type="text"
            name={name}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            className={`w-full outline-none lg:py-2 border-none placeholder:text-[12px] text-gray-800 ${enabled ? "bg-white" : "bg-gray-100 cursor-not-allowed"
              }`}
            disabled={!enabled}
          />
          <div
            onClick={() => handleToggle(key)}
            className="flex items-center ml-2 cursor-pointer"
          >
            <div
              className={`w-10 h-5 flex items-center rounded-full p-1 transition-colors duration-300 ${enabled ? "bg-green-500" : "bg-gray-300"
                }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${enabled ? "translate-x-5" : "translate-x-0"
                  }`}
              />
            </div>
          </div>
        </div>
      </fieldset>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-2 mb-8">
      {renderSocialField("Facebook Profile URL", "facebook", "https://facebook.com/yourprofile", editFb)}
      {renderSocialField("Instagram Profile URL", "instagram", "https://instagram.com/yourprofile", editIg)}
      {renderSocialField("Twitter (X) Profile URL", "twitter", "https://x.com/yourprofile", editX)}
    </div>
  );
};

export default SocialLinks;
