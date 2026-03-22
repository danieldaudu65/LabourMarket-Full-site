import React from 'react';
import { FaStar } from 'react-icons/fa';
import { defaultimage } from '../assets';

const Testimony = ({ image, text, name, rating }) => {
  const safeRating = Math.max(0, Math.min(5, rating || 0));

  return (
    <div className='border m-3 bg-[#F9F9F9] shadow-md flex border-gray-300 rounded-lg overflow-hidden'>
      {/* 🔒 Fixed image box size */}
      <div className='w-32 h-32 flex-shrink-0'>
        <img
          src={image || defaultimage}
          alt={name}
          className='w-full h-full object-cover object-center rounded-l-lg'
        />
      </div>

      <div className='p-3 flex flex-col justify-between w-full'>
        <p className='mb-2 text-sm text-gray-700 line-clamp-3'>{text}</p>

        <div className='flex justify-between items-center'>
          {/* ⭐ Dynamic Stars */}
          <div className='flex text-[#FFC500]'>
            {[...Array(5)].map((_, index) => (
              <FaStar
                key={index}
                className={index < safeRating ? 'text-[#FFC500]' : 'text-gray-300'}
              />
            ))}
          </div>
          <p className='italic font-semibold text-sm text-gray-600 truncate'>
            - {name}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Testimony;
