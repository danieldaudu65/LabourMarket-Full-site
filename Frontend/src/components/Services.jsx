import React, { useState } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { service_slide } from '../data';
import { useNavigate } from 'react-router-dom';
import ModalWrapper from './modalParent';
import Categories from './Categories';

const Services = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [filter, setFilter] = useState("all"); // all | hard | soft
  const navigate = useNavigate();

  const handleJobClick = (jobName) => {
    const encodedName = encodeURIComponent(jobName);
    navigate(`/jobs/categories/${encodedName}?query=${encodedName}&state=All%20Nigeria`);
    setSelectedCategory(null);
  };


  // Shared slider settings
  const baseSettings = {
    infinite: true,
    speed: 500,
    autoplay: !isPaused,
    autoplaySpeed: 2000,
    pauseOnHover: false,
  };

  const settings1 = {
    ...baseSettings,
    slidesToShow: 6,
    slidesToScroll: 1,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 3 } },
      { breakpoint: 600, settings: { slidesToShow: 3 } },
      { breakpoint: 480, settings: { slidesToShow: 3 } },
    ],
  };

  const settings3 = {
    ...baseSettings,
    slidesToShow: 5,
    slidesToScroll: 4,
    autoplaySpeed: 1800,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2, slidesToScroll: 2 } },
      { breakpoint: 600, settings: { slidesToShow: 3 } },
      { breakpoint: 480, settings: { slidesToShow: 3 } },
    ],
  };

  // ✅ Proper filtering logic
  const filteredSlides =
    filter === "all"
      ? service_slide
      : service_slide.filter((s) => s.type === filter);

  // Divide into groups (for multiple sliders)
  const slideGroup1 = filteredSlides.slice(0, 6);
  const slideGroup2 = filteredSlides.slice(3, 9);
  const slideGroup3 = filteredSlides.slice(6).concat(filteredSlides.slice(0, 3));

  // Render category card
  const renderSlide = (data) =>
    data.map((src, index) => (
      <div
        key={index}
        className="p"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          onClick={() => setSelectedCategory(src)}
          className="flex gap-1 items-center justify-center border p-2 rounded-md border-gray-300 bg-white cursor-pointer"
        >
          <img
            src={src.image}
            alt={src.name}
            className="w-4 h-4 lg:w-8 lg:h-8 object-contain"
          />
          <p className="text-[10px] lg:text-base font-medium max-w-[100px] truncate">
            {src.name}
          </p>
        </div>
      </div>
    ));

  return (
    <div className="overflow-hidden w-full lg:mt-8 p-5 lg:px-40 space-y-8">
      {/* ✅ Filter Dropdown */}
      <div className="flex justify-start mb-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 rounded-md font-medium border border-gray-300 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0C67CD]"
        >
          <option value="all">All Categories</option>
          <option value="hard">Hard Skills</option>
          <option value="soft">Digital Skills</option>
        </select>
      </div>

      {/* ✅ Sliders */}
      {filteredSlides.length > 0 ? (
        <>
          {filter === "all" ? (
            // show all in one slider
            <Slider {...settings1}>{renderSlide(filteredSlides)}</Slider>
          ) : (
            // keep the 3-slider layout for filtered views
            <>
              <Slider {...settings1}>{renderSlide(slideGroup1)}</Slider>
              <Slider {...settings3}>{renderSlide(slideGroup2)}</Slider>
              <div className="lg:hidden">
                <Slider {...settings3}>{renderSlide(slideGroup3)}</Slider>
              </div>
            </>
          )}
        </>
      ) : (
        <p className="text-center text-gray-500">No categories found</p>
      )}

      {/* Modal */}
      {selectedCategory && (
        <ModalWrapper
          isOpen={!!selectedCategory}
          onClose={() => setSelectedCategory(null)}
        >
          <Categories
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            handleJobClick={handleJobClick}
          />
        </ModalWrapper>
      )}
    </div>
  );
};

export default Services;
