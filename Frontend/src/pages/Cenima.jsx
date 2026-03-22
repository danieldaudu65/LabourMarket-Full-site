import React, { useState } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import Download from "../components/Download";
import Ready from "../components/Ready";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { apiRequest } from "../utils/api";
import { banner as fallbackBanner } from "../assets";

const Cenima = () => {
  const navigate = useNavigate();
  const { state: advert } = useLocation(); // ✅ Get the advert passed from CinemaBanner

  const [viaWhatsApp, setViaWhatsApp] = useState(false);
  const [viaEmail, setViaEmail] = useState(false);

  const [formData, setFormData] = useState({
    fullname: "",
    phone: "",
    email: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ Handle ticket purchase
  const handlePurchase = async () => {
    if (!viaWhatsApp && !viaEmail) return toast.error("Select at least one delivery method");
    if (viaWhatsApp && !formData.phone) return toast.error("Please enter your phone number");
    if (viaEmail && !formData.email) return toast.error("Please enter your email");
    if (!formData.fullname) return toast.error("Please enter your full name");

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const body = {
        advert_id: advert?._id || "123",
        title: advert?.title || "THE KINGS CLOTHES",
        amount: advert?.amount || 2300,
        fullname: formData.fullname,
        phone_no: formData.phone,
        email: formData.email,
      };

      const { ok, data } = await apiRequest("/user_advert/buy_ticket", "POST", body, token);

      if (ok && data.status === "ok") {
        toast.success("Payment initiated successfully!");
        localStorage.setItem("ticketInfo", JSON.stringify(formData));
        window.location.href = data.response.data.authorization_url;
        // navigate("/payment", { state: { payment: data.payment, advert } }); // optional pass
      } else {
        toast.error(data?.msg || "Failed to initiate payment");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="px-4 py-6 lg:px-32 bg-gray-50">
        {/* Banner */}
        <img
          src={advert?.banner_img_url || fallbackBanner}
          alt={advert?.title || "Movie Banner"}
          className="rounded-md mb-8 w-full object-cover shadow-md h-[300px] lg:h-[450px]"
        />

        {/* Movie Info */}
        <div className="bg-[#E9F2FF] rounded-lg shadow-md p-6 lg:p-10 flex flex-col gap-6">
          <div>
            <p className="font-bold text-lg lg:text-3xl text-gray-900">
              ✨ {advert?.title || "THE KINGS CLOTHES"} - ₦{advert?.price || 2300}
            </p>
            <p className="text-sm lg:text-lg text-gray-700 mt-2 leading-relaxed">
              {advert?.description ||
                "Don’t miss the premiere! Your exclusive invite is just one ticket away. Buy now and be part of the magic! 🎥"}
            </p>
          </div>

          <h2 className="font-semibold text-base lg:text-xl text-gray-800">
            How would you like to receive your ticket?
          </h2>

          {/* Full Name */}
          <fieldset className="border lg:w-1/2 border-gray-300 rounded-lg p-3">
            <legend className="px-2 text-gray-700 text-sm lg:text-base font-medium">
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

          {/* WhatsApp Option */}
          {/* <div className="flex flex-col lg:w-1/2 gap-3 bg-white/30 rounded-lg p-4 border border-gray-200">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={viaWhatsApp}
                onChange={() => setViaWhatsApp(!viaWhatsApp)}
                className="accent-[#0C67CD] w-4 h-4"
              />
              <p className="text-gray-800 font-medium text-sm lg:text-base">Via WhatsApp</p>
            </label>

            {viaWhatsApp && (
              <fieldset className="border border-gray-300 rounded-lg p-3">
                <legend className="px-2 text-gray-700 text-sm lg:text-base font-medium">
                  Phone Number
                </legend>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full border-none outline-none text-sm lg:text-base focus:ring-0"
                  placeholder="+234..."
                />
              </fieldset>
            )}
          </div> */}

          {/* Email Option */}
          <div className="flex flex-col lg:w-1/2 gap-3 bg-white/30 rounded-lg p-4 border border-gray-200">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={viaEmail}
                onChange={() => setViaEmail(!viaEmail)}
                className="accent-[#0C67CD] w-4 h-4"
              />
              <p className="text-gray-800 font-medium text-sm lg:text-base">Via Email</p>
            </label>

            {viaEmail && (
              <fieldset className="border border-gray-300 rounded-lg p-3">
                <legend className="px-2 text-gray-700 text-sm lg:text-base font-medium">
                  Email Address
                </legend>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full border-none outline-none text-sm lg:text-base focus:ring-0"
                  placeholder="example@email.com"
                />
              </fieldset>
            )}
          </div>

          {/* Purchase Button */}
          <div className="flex justify-center mt-8">
            <button
              onClick={handlePurchase}
              disabled={loading}
              className="bg-[#0C67CD] hover:bg-[#0953a1] text-white font-semibold rounded-md px-10 py-3 transition-all duration-300 text-sm lg:text-base disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Processing..." : "Purchase Ticket"}
            </button>
          </div>
        </div>
      </div>

      <Download />
      <Ready />
      <Footer />
    </div>
  );
};

export default Cenima;
