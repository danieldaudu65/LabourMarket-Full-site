import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import toast from "react-hot-toast";
import { API_URL } from "../confiq";
import ClipLoader from "react-spinners/ClipLoader";
import { apfp, defaultimage, eb3 } from "../assets";

const UserProfileEdit = ({artisan}) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    phone_no: "",
  });
  const [profilePic, setProfilePic] = useState(null);
  const [coverPhoto, setCoverPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setForm({ phone_no: parsed.phone_no || "" });
      } catch (err) {
        console.error("Invalid user data in localStorage", err);
      }
    }
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (type === "profile") setProfilePic(file);
    if (type === "cover") setCoverPhoto(file);
  };

  const handleUpdate = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You must be logged in");
      return;
    }

    const formData = new FormData();
    formData.append("phone_no", form.phone_no);
    if (profilePic) formData.append("profile_pic", profilePic);
    if (coverPhoto) formData.append("background_img", coverPhoto);

    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/user_profile/edit_profile`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          From: "user",
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Profile updated successfully");
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate(-1)
        setUser(data.user);
        setProfilePic(null);
        setCoverPhoto(null);
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="relative">
        {/* Cover photo upload */}
        <div className="w-full h-[20vh] lg:h-[30vh] bg-up overflow-hidden relative">
          <img
            src={
              coverPhoto
                ? URL.createObjectURL(coverPhoto)
                : user?.background_img_url || eb3
            }
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <label className="absolute bottom-2 right-2 bg-white/20 px-3 py-2 text-blue-400 rounded-2xl text-xs rounded cursor-pointer shadow">
            Change Background Cover
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e, "cover")}
            />
          </label>
        </div>

        {/* Profile pic */}
        <div className="text-center relative w-full flex  justify-center items-center ">
          <div className="relative w-full lg:px-24 flex flex-row px-2 items-center text-center lg:flex-row lg:text-left lg:items-start lg:px-12">
            <div>

              <img
                src={
                  profilePic
                    ? URL.createObjectURL(profilePic)
                    : user?.img_url || defaultimage
                }
                alt="Profile"
                className="w-26 h-26 lg:w-52 lg:h-52  rounded-full object-cover border-4 border-white -mt-12 z-30 lg:-mt-24 lg:mr-6"
              />
              <label className=" bg-white lg:text-xl px-1 py-0.5 text-[10px] rounded cursor-pointer text-blue-500">
                Change Profile Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, "profile")}
                />
              </label>
            </div>
            <div className="text-left lg:text-lg -mt-3 lg:mt-3">
              <h1 className="font-bold text-sm">{user?.fullname || "Guest User"}</h1>
              <div className='flex text-xs lg:text-lg  gap-2 font-light italic'>
                <p>{user?.email || "No email available"}</p>
                <p>{user?.phone_no || "No email available"}</p>
              </div>
            </div>
          </div>
        </div>
        {/* Phone input */}
        <div className="lg:px-34">


          <fieldset className="border border-gray-400 m-10 px-3 pt-2 mx-4 pb-3 rounded mb-4">
            <legend className="text-sm text-gray-600 px-1">Phone number</legend>
            <input
              name="phone_no"
              value={form.phone_no}
              onChange={handleChange}
              autoComplete="new-password"
              type="number"
              className="w-full outline-none border-none text-gray-800"
            />
          </fieldset>
        </div>

        <button
          onClick={handleUpdate}
          disabled={loading}
          className="bg-blue-600 w-1/2 m-auto my-34 text-white px-4 py-2 rounded-md flex items-center justify-center"
        >
          {loading ? <ClipLoader size={20} color="#fff" /> : "Update"}
        </button>

        <Footer />
      </div>
    </div>
  );
};

export default UserProfileEdit;
