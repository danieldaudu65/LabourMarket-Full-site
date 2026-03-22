import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FaChevronLeft } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { apiRequest } from "../utils/api";
import { useLocation } from "react-router-dom";

const Appeal = () => {

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const status = queryParams.get("status") || "block"; // fallback if none

  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    phone_no: "",
    appeal_msg: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { fullname, email, phone_no, appeal_msg } = formData;

    if (!fullname || !email || !phone_no || !appeal_msg) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);

      const { ok, data } = await apiRequest("/submit_block_appeal", "POST", {
        fullname,
        email,
        phone_no,
        appeal_msg,
        status
      });

      if (ok || data?.msg === "success") {
        toast.success("Appeal submitted successfully! We’ll get back to you soon.");
        setFormData({ fullname: "", email: "", phone_no: "", appeal_msg: "" });
      } else {
        toast.error(data?.msg || "Failed to submit appeal.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      <div className="flex-1 px-4 py-6 lg:px-32 text-gray-800">
        {/* Back Button */}
        <div
          onClick={() => navigate(-1)}
          className="text-[#F7A900] text-sm items-center gap-2 flex cursor-pointer mb-4"
        >
          <FaChevronLeft className="text-xs -mt-1" />
          <p className="lg:text-xl">Back</p>
        </div>

        <div className="bg-white shadow-md rounded-lg p-4 lg:p-8">
          <h1 className="text-2xl lg:text-4xl font-bold mb-6 text-gray-900">
            Submit an Appeal
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name */}
            <fieldset className="border border-gray-300 rounded-lg p-3 lg:p-4 focus-within:border-[#F7A900] transition">
              <legend className="px-2 text-sm lg:text-base font-medium text-gray-700">
                Full Name
              </legend>
              <input
                type="text"
                name="fullname"
                value={formData.fullname}
                onChange={handleChange}
                className="w-full border-none outline-none text-sm lg:text-base focus:ring-0"
              />
            </fieldset>

            {/* Email */}
            <fieldset className="border border-gray-300 rounded-lg p-3 lg:p-4 focus-within:border-[#F7A900] transition">
              <legend className="px-2 text-sm lg:text-base font-medium text-gray-700">
                Email Address
              </legend>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border-none outline-none text-sm lg:text-base focus:ring-0"
              />
            </fieldset>

            {/* Phone */}
            <fieldset className="border border-gray-300 rounded-lg p-3 lg:p-4 focus-within:border-[#F7A900] transition">
              <legend className="px-2 text-sm lg:text-base font-medium text-gray-700">
                Phone Number
              </legend>
              <input
                type="tel"
                name="phone_no"
                value={formData.phone_no}
                onChange={handleChange}
                className="w-full border-none outline-none text-sm lg:text-base focus:ring-0"
              />
            </fieldset>

            {/* Message */}
            <fieldset className="border border-gray-300 rounded-lg p-3 lg:p-4 focus-within:border-[#F7A900] transition">
              <legend className="px-2 text-sm lg:text-base font-medium text-gray-700">
                Message
              </legend>
              <textarea
                name="appeal_msg"
                value={formData.appeal_msg}
                onChange={handleChange}
                rows="5"
                className="w-full border-none outline-none text-sm lg:text-base focus:ring-0 resize-none"
              />
            </fieldset>

            {/* Submit Button */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className={`w-full lg:w-1/3 bg-blue-600 text-white py-2 lg:py-3 rounded-lg font-semibold text-sm lg:text-base hover:bg-yellow-500 transition-all duration-300 ${loading && "opacity-70 cursor-not-allowed"
                  }`}
              >
                {loading ? "Submitting..." : "Submit Appeal"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Appeal;
