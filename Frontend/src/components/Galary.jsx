import React, { useEffect, useState } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const Gallery = ({ artisan }) => {
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [activeTab, setActiveTab] = useState("images");
  const [selectedImage, setSelectedImage] = useState(null);
  const [isElite, setIsElite] = useState(false);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const userSub = JSON.parse(localStorage.getItem("user_sub"));
    const activeUser = artisan || storedUser;

    if (activeUser?.gallery_img_urls) {
      setImages(activeUser.gallery_img_urls);
    }
    if (activeUser?.gallery_video_urls) {
      setVideos(activeUser.gallery_video_urls);
    }

    // if it's not an artisan, check user plan
    if (!artisan && userSub?.plan === "elite") {
      setIsElite(true);
    }
  }, [artisan]);

  const settings = {
    dots: false,
    infinite: images.length > 2,
    speed: 500,
    slidesToShow: Math.min(images.length, 2.5),
    slidesToScroll: 1,
    autoplay: images.length > 2,
    autoplaySpeed: 3000,
    arrows: true,
    centerMode: true, // enables centered slides
    centerPadding: "20px", // space on left/right of current slide
  };



  const showVideos = artisan || isElite; // only artisans or elite users can see videos

  return (
    <div className="p-4 lg:px-64 lg:text-lg lg:mb-8">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-semibold">
          {activeTab === "videos" ? "Media" : "Gallery"}
        </h2>

        {/* Show tab switcher only if artisan or elite user */}
        {showVideos ? (
          <div className="flex bg-gray-100 rounded-md px-2 py-1 text-sm">
            <button
              className={`px-5 py-1 rounded-l-sm border border-blue-600 transition-all duration-200 ${activeTab === "images" ? "bg-[#0C67CD] text-white" : "text-gray-600"
                }`}
              onClick={() => setActiveTab("images")}
            >
              Photo
            </button>
            <button
              className={`px-5 py-1 rounded-r-sm border border-blue-600 transition-all duration-200 ${activeTab === "videos" ? "bg-[#0C67CD] text-white" : "text-gray-600"
                }`}
              onClick={() => setActiveTab("videos")}
            >
              Video
            </button>
          </div>
        ) : (
          <div className="flex bg-gray-100 rounded-md px-2 py-1 text-sm">
            <button className="px-5 py-1 rounded-sm border border-blue-600 bg-[#0C67CD] text-white">
              Photo
            </button>
          </div>
        )}
      </div>

      {/* IMAGE SECTION */}
      {activeTab === "images" ? (
        images.length > 1 ? (
          <Slider {...settings}>
            {images.map((img, idx) => (
              <div key={idx} className="px-2"> {/* add horizontal padding */}
                <img
                  src={img}
                  alt={`Gallery ${idx + 1}`}
                  className="w-full h-[300px] rounded-lg object-cover cursor-pointer"
                  onClick={() => setSelectedImage(img)}
                />
              </div>
            ))}
          </Slider>

        ) : images.length === 1 ? (
          <img
            src={images[0]}
            alt="Gallery"
            className="w-[200px] h-[200px] rounded-lg mx-auto object-cover cursor-pointer"
            onClick={() => setSelectedImage(images[0])}
          />
        ) : (
          <p className="text-gray-500">No gallery images available.</p>
        )
      ) : showVideos && videos.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto">
          {videos.map((vid, idx) => (
            <video
              key={idx}
              controls
              className="w-[400px] h-[400px] rounded-lg object-contain"
            >
              <source src={vid} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ))}
        </div>
      ) : (
        showVideos && <p className="text-gray-500">No videos available.</p>
      )}

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Full view"
            className="max-w-full max-h-[90vh] rounded"
          />
        </div>
      )}
    </div>
  );
};

export default Gallery;
