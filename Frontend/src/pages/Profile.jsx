import React, { useState, useEffect } from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import pb from '../assets/prof.png';
import { defaultimage, dp } from '../assets';
import ProfileSettings from '../components/ProfileSettings';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [profilePic, setProfilePic] = useState(null);
  const [backgroundImg, setBackgroundImg] = useState(null);

  // 🔹 Fetch user data from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  // 🔹 Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (profilePic) URL.revokeObjectURL(profilePic);
      if (backgroundImg) URL.revokeObjectURL(backgroundImg);
    };
  }, [profilePic, backgroundImg]);

  // 🔹 Determine final image URLs (priority: new upload → user img → fallback)
  const finalProfilePic = profilePic
    ? URL.createObjectURL(profilePic)
    : user?.img_url || defaultimage;

  const finalBackgroundImg = backgroundImg
    ? URL.createObjectURL(backgroundImg)
    : user?.
      background_img_url || pb;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Background Section */}
      <div
        style={{
          backgroundImage: `url(${finalBackgroundImg})`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        className="relative w-full h-[25vh] sm:h-[25vh] md:h-[30vh] lg:h-[35vh]"
      >
        <label className="absolute bottom-4 right-4 bg-white/30 hover:bg-white/50 rounded-md text-xs px-3 py-1 cursor-pointer backdrop-blur-sm transition z-20">
          Change Background
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={(e) => setBackgroundImg(e.target.files[0])}
          />
        </label>
      </div>


      {/* Profile Image */}
      <div className="relative flex w-fit flex-col z-30 -mt-12 lg:-mt-17 ml-6 lg:ml-20">
        <img
          src={finalProfilePic}
          alt="Profile"
          className="w-24 lg:w-40 h-24 lg:h-40 rounded-full object-cover border-4 border-white shadow-md"
        />
        <label className="mt-2 text-[#0C67CD] text-sm font-semibold cursor-pointer hover:underline">
          Change Profile Image
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={(e) => setProfilePic(e.target.files[0])}
          />
        </label>
      </div>

      {/* Profile Settings */}
      <div className="flex-grow mt-22">
        <ProfileSettings profilePic={profilePic} backgroundImg={backgroundImg} />
      </div>

      <Footer />
    </div>
  );
};

export default Profile;
