import React from "react";
import { apple, downloadBgL, downloadBgS, google, phone } from "../assets";

const Download = () => {
  return (
    <div
      id="download"
      className="p-6 py-12 lg:px-35 lg:flex lg:py-24 justify- gap-32 items-center bg-cover bg-no-repeat"
      style={{
        backgroundImage: `url(${downloadBgS})`,
      }}
    >
      {/* Large screen background override */}
      <style>
        {`
          @media (min-width: 1024px) {
            .download-section {
              background-image: url(${downloadBgL});
            }
          }
        `}
      </style>

      <div className="download-section w-full lg:flex lg:items-center lg:gap-32">
        <img src={phone} alt="" className="lg:block hidden lg:w-[35%]" />

        <div className="lg:w-1/2">
          <div>
            <h3 className="text-[#0C67CD] lg:text-2xl lg:mb-6">
              On the Go? Download Our App
            </h3>
            <p className="text-3xl lg:text-6xl font-bold mt-1">
              Skip the Stress. <br />
              Find the <span className="text-[#F7A900]">Right Artisan, </span>
              Fast.
            </p>
          </div>

          <p className="my-6 textxl lg:text-2xl">
            Discover and hire verified local artisans, from hairdressers to
            carpenters anytime, anywhere.
          </p>

          <div className="flex gap-3 mb-6">
            <img src={google} alt="" className="lg:w-42 cursor-pointer" />
            <img src={apple} alt="" className="lg:w-42 cursor-pointer" />
          </div>
        </div>

        <img src={phone} alt="" className="lg:hidden" />
      </div>
    </div>
  );
};

export default Download;
