import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import { IoTrashBin } from "react-icons/io5";
import { g1, g2, g3 } from '../assets';
import Button from './Button';
import ModalWrapper from './modalParent';
import Congrate from './Congrate';
import { API_URL } from '../confiq';
import toast, { Toaster } from 'react-hot-toast';
import ClipLoader from 'react-spinners/ClipLoader';
import Gallary from './Gallary';
import { apiRequest } from '../utils/api';
import SocialLinks from "./SocialLinks";



const ProfileSettings = ({ profilePic, backgroundImg, mode = "edit" }) => {

  // console.log(mode);

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const [modal, setModal] = useState(0);
  const [profilePicfile, setProfilePicfile] = useState(user.img_url || null);
  const [backgroundImgfile, setBackgroundImgfile] = useState(user.background_img_url || null);

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [galary, setGalary] = useState([]);
  const [pendingVideos, setPendingVideos] = useState([]);



  const savedProfile = JSON.parse(localStorage.getItem("profileSetup")) || {};
  const storedCategory = savedProfile.service_category || "";
  const storedService = savedProfile.specific_service || "";
  const storedLocation = savedProfile.location || "";
  const storedRole = savedProfile.role || "";

  // ✅ If location.state exists, use it, else fallback to localStorage
  const selectedCategory = location.state?.category || storedCategory;
  const selectedService = location.state?.service || storedService;
  const selectedLocation = location.state?.location || storedLocation;
  const profileType = location.state?.profileType || storedRole;
  const [pendingImages, setPendingImages] = useState([]);



  const [formData, setFormData] = useState({
    fullname: mode === "edit" ? user.fullname || "" : "",
    phone_no: mode === "edit" ? user.phone_no || "" : "",
    service_category: mode === "edit" ? user.service_category || selectedCategory : selectedCategory,
    specific_service: mode === "edit" ? user.specific_service || selectedService : selectedService,
    location:
      mode === "edit"
        ? user.location ||
        selectedLocation ||
        (user.state && user.city ? `${user.city}, ${user.state}` : "")
        : selectedLocation,
    state: mode === "edit" ? user.state || "" : "",
    city: mode === "edit" ? user.city || "" : "",
    min_service_charge: mode === "edit" ? user.min_service_charge || "" : "",
    short_desc: mode === "edit" ? user.short_desc || "" : "",
    long_desc: mode === "edit" ? user.long_desc || "" : "",
    facebook_profile_url: mode === "edit" ? user.facebook_profile_url || "" : "",
    insta_profile_url: mode === "edit" ? user.insta_profile_url || "" : "",
    twitter_profile_url: mode === "edit" ? user.twitter_profile_url || "" : "",
    portfolio_link: mode === "edit" ? user.portfolio_link || "" : "",
  });


  useEffect(() => {
    if (user?.gallery_img_urls?.length > 0 && galary.length === 0) {
      setGalary(user.gallery_img_urls);
    }
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (mode === "edit" && user) {
      const locationStr =
        user.city && user.state
          ? `${user.city}, ${user.state}`
          : user.city || user.state || "";

      setFormData(prev => ({
        ...prev,
        location: locationStr,
        state: user.state || "",
        city: user.city || ""
      }));
    }
  }, [mode]); // ✅ only depend on mode


  useEffect(() => {
    setFormData(prev => {
      if (
        prev.service_category === selectedCategory &&
        prev.specific_service === selectedService &&
        prev.location === selectedLocation
      ) {
        return prev;
      }
      return {
        ...prev,
        service_category: selectedCategory || prev.service_category,
        specific_service: selectedService || prev.specific_service,
        location: selectedLocation || prev.location,
      };
    });
  }, [selectedCategory, selectedService, selectedLocation]);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleActiveSocialsChange = (updatedSocials) => {
    console.log("Updated active socials:", updatedSocials);
    setFormData(prev => ({
      ...prev,
      ...updatedSocials
    }));
  };
  const handleSubmit = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      // ✅ Step 1: Upload pending gallery images (if any)
      let uploadedGalleryUrls = [];
      if (pendingImages.length > 0) {
        const formDataObj = new FormData();
        pendingImages.forEach((file) => formDataObj.append("images", file));

        const { ok, data } = await apiRequest(
          "/user_profile/upload_gallery_imgs",
          "POST",
          formDataObj,
          token,
          true
        );

        if (ok && data?.img_urls) {
          uploadedGalleryUrls = data.img_urls;
          setGalary((prev) => [
            ...prev.filter((url) => !url.startsWith("blob:")),
            ...uploadedGalleryUrls,
          ]);
          setPendingImages([]);
        }
      }

      // ✅ Step 1b: Upload pending gallery videos (if any)
      let uploadedVideoUrls = [];
      if (pendingVideos.length > 0) {
        const formDataVideos = new FormData();
        pendingVideos.forEach((file) => formDataVideos.append("videos", file));

        const { ok, data } = await apiRequest(
          "/user_profile/upload_gallery_video", // ✅ your backend endpoint
          "POST",
          formDataVideos,
          token,
          true
        );

        if (ok && data?.urls) {
          uploadedVideoUrls = data.urls;
          setPendingVideos([]);
        }
      }

      // ✅ Step 2: Submit main profile form
      const form = new FormData();

      let { location, city: _, state: __, ...rest } = formData;
      let city = "";
      let state = "";

      const locationStr = Array.isArray(location)
        ? location.filter(Boolean).join(", ")
        : location;

      if (locationStr && locationStr.includes(",")) {
        const parts = locationStr.split(",").map((p) => p.trim());
        city = parts[0];
        state = parts[1] || "";
      } else {
        city = locationStr || "";
      }

      city = String(city || "");
      state = String(state || "");

      Object.keys(rest).forEach((key) => {
        let value = rest[key];
        if (key === "min_service_charge" && value) {
          const strValue = typeof value === "string" ? value : String(value);
          value = parseInt(strValue.replace(/[^0-9]/g, ""), 10);
        }
        form.append(key, value);
      });

      form.append("city", city);
      form.append("state", state);
      form.append("role", "artisan");

      if (profilePicfile instanceof File) form.append("profile_pic", profilePicfile);
      if (backgroundImgfile instanceof File)
        form.append("background_img", backgroundImgfile);
      if (profilePic) form.append("profile_pic", profilePic);
      if (backgroundImg) form.append("background_img", backgroundImg);

      if (uploadedGalleryUrls.length > 0)
        form.append("gallery_img_urls", JSON.stringify(uploadedGalleryUrls));

      if (uploadedVideoUrls.length > 0)
        form.append("gallery_video_urls", JSON.stringify(uploadedVideoUrls)); // ✅ send videos to backend

      const { ok, data } = await apiRequest(
        "/user_profile/edit_profile",
        "POST",
        form,
        token,
        true
      );

      setLoading(false);

      if (ok && data.status === "ok" && data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));

        if (mode === "edit") {
          toast.success("Profile updated successfully!");
          setTimeout(() => navigate("/artisan/profile"), 1000);
        } else {
          toast.success("Profile created successfully!");
          setModal(1);
        }
      } else {
        toast.error(data?.msg || "Error updating profile");
      }
    } catch (err) {
      setLoading(false);
      toast.error("Something went wrong. Please try again!");
      console.error(err);
    }
  };




  return (
    <div className='p-3 lg:px-95 lg:m-20'>
      <Toaster position="top-right" reverseOrder={false} />

      {/* Service Category */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1">Service Category</legend>
        <input
          type="text"
          readOnly
          value={formData.service_category}
          placeholder="Select category"
          className="w-full outline-none border-none text-gray-800 cursor-pointer"
          onClick={() => navigate('/select-category', { state: { from: 'profile' } })}
        />
      </fieldset>

      {/* Specific Service */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1">Specific Service</legend>
        <input
          type="text"
          readOnly
          value={formData.specific_service}
          placeholder="Select service"
          className="w-full outline-none border-none text-gray-800 cursor-pointer"
          onClick={() => navigate('/select-service', { state: { from: 'profile', category: formData.service_category } })}
        />
      </fieldset>

      {/* Location */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1">Location</legend>
        <input
          type="text"
          readOnly
          value={formData.location}
          placeholder="Select location"
          className="w-full outline-none border-none text-gray-800 cursor-pointer"
          onClick={() => navigate('/post-job/select-location', { state: { from: 'profile' } })}
        />
      </fieldset>

      {/* Minimum Service Charge */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1">Minimum Service charge (#)</legend>
        <select
          name="min_service_charge"
          value={formData.min_service_charge}
          onChange={handleChange}
          className="w-full outline-none border-none text-gray-800 bg-white"
        >
          <option value="">Select Minimum Charge</option>
          <option value="#10,000">#10,000</option>
          <option value="#20,000">#20,000</option>
          <option value="#35,000">#35,000</option>
          <option value="#50,000">#50,000</option>
          <option value="#75,000">#75,000</option>
          <option value="#100,000">#100,000</option>
        </select>
      </fieldset>

      {/* Short Description */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-8">
        <legend className="text-sm text-gray-600 px-1">Short description of service</legend>
        <textarea
          rows={3}
          name="short_desc"
          value={formData.short_desc}
          onChange={handleChange}
          className="w-full outline-none border-none text-gray-800 resize-none"
          placeholder="Write a brief description of your service..."
        />
      </fieldset>

      {/* Long Description */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-8">
        <legend className="text-sm text-gray-600 px-1">Long description of service</legend>
        <textarea
          rows={6}
          name="long_desc"
          value={formData.long_desc}
          onChange={handleChange}
          className="w-full outline-none border-none text-gray-800 resize-none"
          placeholder="Provide a detailed description of your service..."
        />
      </fieldset>

      <SocialLinks
        formData={formData}
        handleChange={handleChange}
        onActiveSocialsChange={handleActiveSocialsChange}
      />
      <Gallary
        galary={galary}
        setGalary={setGalary}
        formData={formData}
        handleChange={handleChange}
        token={localStorage.getItem("token")}
        pendingImages={pendingImages}
        setPendingImages={setPendingImages}
        pendingVideos={pendingVideos}         // ✅ new
        setPendingVideos={setPendingVideos}   // ✅ new
        user={user}
      />



      {/* Submit */}
      <div className='flex mb-8 justify-center'>
        <Button
          text={mode === "edit" ? "Update Profile" : "Create Profile"}
          onClick={handleSubmit}
          isLoading={loading}
        />


      </div>


      {/* Modal */}
      <ModalWrapper onClose={() => setModal(0)} isOpen={modal === 1}>
        <Congrate />
      </ModalWrapper>
    </div>
  );
};

export default ProfileSettings;
