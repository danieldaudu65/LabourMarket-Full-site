import React, { useEffect, useState } from 'react';
import { CiHeart } from 'react-icons/ci';
import { FaHeart, FaStar } from 'react-icons/fa';
import { useNavigate, useLocation } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { defaultimage } from '../assets';
import toast, { Toaster } from 'react-hot-toast';

const ServiceInNeedC = ({ image, name, text, amount, star, like, _id, isFavorite = false }) => {
  const navigate = useNavigate();
  const location = useLocation(); // 👈 detect current route
  const fallbackImage = defaultimage;
  const [favorite, setFavorite] = useState(isFavorite);

  // Utility function to format numbers
  const formatAmount = (num) => {
    if (!num) return "0";
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(0)}k`;
    return num.toString();
  };

  const toggleFavorite = async (e) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in to perform this action.");
      navigate("/login");
      return;
    }

    try {
      const { ok, data } = await apiRequest(
        "/user_artisan/favourite_artisan",
        "POST",
        { artisan_id: _id },
        token
      );

      if (ok && data.status === "ok") {
        const newFav = !favorite;
        setFavorite(newFav);

        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }

        if (newFav) {
          toast.success(`${name} added to favorites ❤️`);
        } else {
          toast(`${name} removed from favorites`, { icon: '❌' });
        }
      } else {
        toast.error(data.msg || "Something went wrong!");
      }
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
      toast.error("Failed to update favorite.");
    }
  };

  // ✅ If the current route is "/favourite", always show red heart
  const isFavouritePage = location.pathname.includes("/favorites");

  return (
    <>
      <div
        onClick={() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
          navigate('/artisan/profile/artisan', { state: { artisan_id: _id } });
        }}
        className='border mx-1 cursor-pointer rounded-lg flex flex-col border-gray-300 shadow-md my-4 lg:m-2 hover:shadow-lg transition-shadow duration-200'
      >
        <div className="w-full h-38 lg:h-60 overflow-hidden rounded-t-lg">
          <img
            src={image || defaultimage}
            alt={name || "Artisan"}
            className="w-full h-full object-cover"
            onError={(e) => (e.currentTarget.src = fallbackImage)}
          />
        </div>

        <div className='flex flex-col lg:p-2 h-fit justify-between'>
          <div className='flex mx-2 justify-between items-center'>
            <p className='font-bold text-[14px] my-4 lg:text-xl'>{name}</p>

            {/* ❤️ toggle dynamically */}
            <div
              onClick={toggleFavorite}
              className='bg-gray-200 rounded-full p-1 cursor-pointer'
            >
              {favorite || isFavouritePage ? (
                <FaHeart className='lg:text-3xl text-red-600' />
              ) : (
                <CiHeart className='lg:text-3xl' />
              )}
            </div>
          </div>

          <p className="text-gray-800 mb-2 lg:mb-4 mx-2 text-[12px] lg:text-lg line-clamp-2">
            {text}
          </p>

          <div className='flex justify-between mx-2 my-2 items-end'>
            <div className='flex items-center lg:text-lg lg:font-bold text-[10px]'>
              <p className='font-normal'>{star}.0</p>
              <FaStar className='text-[#FFC500] ml-1 text-lg mr-1' />
              <p className='font-normal'>({like || "0.00"})</p>
            </div>
            <p className='lg:text-lg lg:font-bold text-[10px] text-[#0C67CD]'>
              From {isNaN(amount) ? "0.00" : formatAmount(amount)}
            </p>
          </div>
        </div>
      </div>

      <Toaster position="top-right" reverseOrder={false} />
    </>
  );
};

export default ServiceInNeedC;
