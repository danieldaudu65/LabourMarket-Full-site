// import React from "react";
// import ClipLoader from "react-spinners/ClipLoader";

// const Loader = ({ loading }) => {
//   return (
//     <div className="flex items-center justify-center w-full h-[60vh]">
//       <ClipLoader
//         color="#0C67CD"
//         loading={loading}
//         size={50}
//         aria-label="Loading Spinner"
//         data-testid="loader"
//       />
//     </div>
//   );
// };

// export default Loader;


import React from "react";
import logo from "../assets/logo.svg";
import { logoF } from "../assets";

const Loader = () => {
  return (
    <div className="flex items-center justify-center w-full h-[60vh]">
      <img
        src={logo}
        alt="Logo Loader"
        className="w-24 animate-bounce"
      />
    </div>
  );
};

export default Loader;
