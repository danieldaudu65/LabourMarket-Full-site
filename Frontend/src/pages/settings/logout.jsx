import React from 'react';

const Logout = ({ onClose }) => {

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Redirect to home
    window.location.href = "/";
  };

  return (
    <div className='bg-white pt-6 flex justify-center items-center flex-col m-2 rounded-md'>
      <p className='text-[#0C67CD] font-semibold text-lg'>Log out</p>

      <p className='p-4 text-center text-black'>Are you sure you want to log out from your account?</p>

      <div className='flex w-full'>
        {/* "Yes" = logout and redirect */}
        <button 
          onClick={handleLogout} 
          className='flex w-full border justify-center py-4 font-semibold mt-8 border-gray-200 text-red-500'
        >
          Yes
        </button>

        {/* "No" = just close modal */}
        <button 
          onClick={onClose} 
          className='flex w-full border justify-center text-[#0C67CD] py-4 font-semibold mt-8 border-gray-200'
        >
          No
        </button>
      </div>
    </div>
  );
}

export default Logout;
