import React, { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { empty, verify } from "../assets";
import { apiRequest } from "../utils/api";
import { toast } from "react-hot-toast";

const GetVerified = ({ onClose, onNext }) => {
  const [fullname, setFullname] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);

  const token = localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fullname || !file) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("fullname", fullname);
      formData.append("file", file);

      const { ok, data } = await apiRequest(
        "/user_profile/request_verification",
        "POST",
        formData,
        token,
        true
      );

      if (ok && data.status === "ok") {
        toast.success("Verification request sent successfully!");
        setSuccessModal(true);
      } else {
        toast.error(data?.msg || "Failed to send verification request");
      }
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg p-6 w-[90%] lg:w-full max-w-md mx-auto shadow-md">
      {!successModal ? (
        <>
          <h3 className="text-xl font-bold text-center mb-3 text-gray-800">
            Build Trust, Get Verified
          </h3>

          <div className="flex justify-center mb-4">
            <img src={verify} alt="Verify" className="w-24 h-24 object-contain" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">

            {/* Fullname field */}
            <fieldset className="border border-gray-300 rounded-md ">
              <legend className="text-sm text-gray-500 px-2">Full Name</legend>
              <input
                type="text"
                // placeholder="Enter your full name"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                className="border-none outline-none px-2 pb-3  w-full text-gray-700"
              />
            </fieldset>

            {/* Upload ID field */}
            <fieldset className="border border-gray-300 rounded-md w-fit p-3">
              <legend className="text-sm text-gray-500 px-2">Upload Official ID</legend>

              <div className="flex flex-col items-center justify-center mt-2">
                <label
                  htmlFor="fileUpload"
                  className="relative w-32 h-32 rounded-md  border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 transition-all duration-300"
                >
                  {file ? (
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Preview"
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <img src={empty} alt="" />
                    </div>
                  )}
                  <input
                    id="fileUpload"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>

              </div>
            </fieldset>

            <button
              type="submit"
              disabled={loading}
              className={`w-full lg:w-1/3 m-auto lg:mt-4 py-2 mt-2 text-white font-semibold rounded-md ${loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
              {loading ? "Submitting..." : "Submit"}
            </button>
          </form>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center text-center">
          <h3 className="text-xl font-bold text-green-600 mb-2">
            Request Sent Successfully 🎉
          </h3>
          <p className="text-gray-700 mb-4">
            Your verification request has been received. We’ll notify you once
            it’s approved.
          </p>
          <button
            onClick={() => {
              onClose(); // close the modal
              onNext('/artisan/profile'); // navigate to profile
            }}
            className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
          >
            Go to Profile
          </button>

        </div>
      )}
    </div>
  );
};

export default GetVerified;
