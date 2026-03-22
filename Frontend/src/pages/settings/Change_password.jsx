import React, { useState } from "react";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { FaChevronLeft } from "react-icons/fa";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ClipLoader } from "react-spinners";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:2000";

const Change_password = () => {
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error("All fields are required");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("No authentication token found");
      return;
    }

    try {
      setLoading(true);

      // use normal fetch here since endpoint returns HTML, not JSON
      const res = await fetch(`${API_URL}/user_auth/reset_password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          new_password: newPassword,
          resetPasswordCode: token,
        }),
      });

      const text = await res.text(); // handle HTML response

      if (res.ok && text.includes("reset successfully")) {
        toast.success("Password updated successfully!");
        navigate(-1);
      } else if (text.includes("Token expired")) {
        toast.error("Reset token has expired, please try again.");
      } else if (text.includes("Token verification failed")) {
        toast.error("Invalid or expired reset token.");
      } else {
        toast.error("Failed to reset password.");
        console.error("Response text:", text);
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="p-4 lg:px-64 lg:py-12">
        <div
          className="flex gap-2 lg:text-lg top-2 left-4 text-black text-sm items-center cursor-pointer"
          onClick={() => navigate(-1)}
        >
          <FaChevronLeft className="text-[8px]" />
          <p>Back</p>
        </div>

        <p className="h-[100%] text-[20px] lg:text-7xl font-bold m-auto flex justify-center items-center text-black">
          Change Password
        </p>

        <form onSubmit={handleSubmit} className="mt-6 lg:w-1/2 lg:m-auto lg:my-10">
          {/* Old Password */}
          <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
            <legend className="text-sm text-gray-600 px-1">Old Password</legend>
            <input
              autoComplete="current-password"
              type={showOldPassword ? "text" : "password"}
              className="w-full outline-none border-none text-gray-800 pr-10"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-[50%] translate-y-[-50%] text-gray-500"
              onClick={() => setShowOldPassword((prev) => !prev)}
            >
              {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </fieldset>

          {/* New Password */}
          <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
            <legend className="text-sm text-gray-600 px-1">New Password</legend>
            <input
              autoComplete="new-password"
              type={showNewPassword ? "text" : "password"}
              className="w-full outline-none border-none text-gray-800 pr-10"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-[50%] translate-y-[-50%] text-gray-500"
              onClick={() => setShowNewPassword((prev) => !prev)}
            >
              {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </fieldset>

          {/* Confirm Password */}
          <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4 relative">
            <legend className="text-sm text-gray-600 px-1">Confirm New Password</legend>
            <input
              autoComplete="new-password"
              type={showConfirmPassword ? "text" : "password"}
              className="w-full outline-none border-none text-gray-800 pr-10"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-[50%] translate-y-[-50%] text-gray-500"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </fieldset>

          <button
            type="submit"
            className="bg-[#0C67CD] mt-6 mb-12 py-3 my-8 w-1/2 text-white flex items-center justify-center m-auto rounded-lg"
            disabled={loading}
          >
            {loading ? <ClipLoader size={20} color="#fff" /> : "Save & Update"}
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default Change_password;
