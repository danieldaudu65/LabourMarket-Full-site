import React from "react";
import ClipLoader from "react-spinners/ClipLoader";

const Button = ({ text, onClick, className, isLoading }) => {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={`px-6 py-2 rounded bg-blue-600 text-white font-semibold ${className || ''}`}
    >
      {isLoading ? <ClipLoader size={20} color="#fff" /> : text}
    </button>
  );
};

export default Button;
