import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const LoadingSlider = () => {
  const settings = {
    dots: false,
    arrows: false,
    infinite: true,
    autoplay: true,
    speed: 2000,
    autoplaySpeed: 0,
    cssEase: "linear",
    slidesToShow: 5,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: 3 },
      },
      {
        breakpoint: 640,
        settings: { slidesToShow: 2 },
      },
    ],
  };

  return (
    <div className="bg-white py-6">
      <Slider {...settings}>
        {[...Array(10)].map((_, i) => (
          <div key={i} className="flex justify-center">
            <div className="w-28 h-16 bg-gray-200 animate-pulse rounded-md" />
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default LoadingSlider;
