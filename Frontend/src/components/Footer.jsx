import React, { useState } from 'react';
import { logoF } from '../assets';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaFacebook, FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import ModalWrapper from './modalParent';
import Access_Restrict from './Access_Restrict';

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [modal, setModal] = useState(false);

  const isLoggedIn = !!localStorage.getItem("token");
  const userStr = localStorage.getItem("user");

  let user = null;
  try {
    const userStr = localStorage.getItem("user");
    user = userStr ? JSON.parse(userStr) : null;
  } catch (err) {
    console.error("Invalid user data in localStorage:", err);
    localStorage.removeItem("user");
  }

  const handleSocialClick = () => {
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      navigate("/");
    }
  };

  const handleNavClick = (link) => {
    if (link === "message") {
      const userSubStr = localStorage.getItem("user_sub");
      const userSub = userSubStr ? JSON.parse(userSubStr) : null;

      if (!userSub) {
        setModal(true);
        return;
      }
      navigate("/message");
      return;
    }

    if (link === "profile") {
      if (user) {
        if (user?.role === "user") navigate("/user/profile");
        else if (user?.role === "artisan") navigate("/artisan/profile");
        else navigate("/profile");
      } else {
        navigate("/profile");
      }
    } else {
      navigate(`/${link}`);
    }
  };

  return (
    <div className="bg-[#0D2039] lg:pt-20 lg:px-40 p-6 pt-8">
      <div className="lg:flex">
        <div>
          <img src={logoF} className="lg:w-[250px] w-34 lg:mb-4" alt="Logo" />
          <p className="text-gray-400 w-1/2 lg:text-lg lg:mb-16 text-sm mt-2 lg:mt-4">
            Suite 204, Atlantic Plaza,
            23 Admiralty Way, Lekki Phase 1,
            Lagos, Nigeria
          </p>
        </div>

        <div className="mt-6 lg:w-[50%] justify-start gap-80 lg:flex">
          <div className="mb-4">
            <h1 className="text-[#F6A120] text-[18px] lg:text-xl lg:font-bold lg:mb-4">Quick Link</h1>
            <div className="flex flex-col lg:text-lg text-[13px] text-gray-400">
              <Link to="/services">Services</Link>
              <Link to="/jobs">Jobs</Link>

              {isLoggedIn && (
                <button onClick={() => handleNavClick("message")} className="text-left">
                  Message
                </button>
              )}

              {isLoggedIn && (
                <button onClick={() => handleNavClick("profile")} className="text-left">
                  Profile
                </button>
              )}

            </div>
          </div>

          <div className="mb-4">
            <h1 className="text-[18px] text-[#F6A120] lg:text-xl lg:font-bold lg:mb-4">Contact</h1>
            <div className="flex flex-col lg:text-lg text-gray-400 text-[13px]">
              <Link to="/contact">Contact Us</Link>
              <Link to="/privacy-policy">Privacy Policy</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Icons */}
      <div className="flex gap-3 lg:hidden mb-4">
        {[<FaFacebook />, <FaInstagram />].map((item, index) => (
          <div
            key={index}
            onClick={handleSocialClick}
            className="text-white bg-[#383D38] text-[20px] rounded-full p-2 cursor-pointer"
          >
            {item}
          </div>
        ))}
      </div>

      <hr className="text-white" />

      <div className="flex justify-between items-center">
        <p className="text-[10px] text-white my-3 lg:text-xl lg:my-4 lg:mb-10">
          Copyright &copy; 2025 Labour Market. All Rights Reserved
        </p>
        <div className="gap-3 mb-4 lg:flex hidden">
          {[<FaFacebookF />, <FaInstagram />, <FaLinkedinIn />, <FaXTwitter />].map((item, index) => (
            <div
              key={index}
              onClick={handleSocialClick}
              className={`${index === 0 ? ' ' : ''
                }text-white bg-[#383D38] hover:bg-orange-400 transition ease duration-100 text-[35px] rounded-full p-3 mt-3 cursor-pointer`}
            >
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* Subscription Modal */}
      <ModalWrapper isOpen={modal} onClose={() => setModal(false)}>
        <Access_Restrict
          onClose={() => setModal(false)}
          onNext={() => navigate('/artisan/subscription')}
        />
      </ModalWrapper>
    </div>
  );
};

export default Footer;
