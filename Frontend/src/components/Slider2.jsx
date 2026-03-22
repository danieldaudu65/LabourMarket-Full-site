import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, replace } from '../assets';

const Slider2 = () => {
    const images = [c1, c2, replace, c4, c5, c6, c7, c8, c9, c10, c11];
    // Slick slider settings
    const settings = {
        infinite: true, // Loop through the slides
        speed: 500, // Speed of the sliding animation
        slidesToShow: 4.5, // Number of slides visible at once
        slidesToScroll: 1, // Number of slides to scroll at a time
        autoplay: true, // Auto-scroll the slides
        autoplaySpeed: 10000, // Time interval for auto-scroll
        pauseOnHover: true, // Pause when hovered
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 3,
                },
            },
            {
                breakpoint: 600,
                settings: {
                    slidesToShow: 3,
                },
            },
            {
                breakpoint: 480,
                settings: {
                    slidesToShow: 3,
                },
            },
        ],
    };
    return (
        <div className="overflow-hidden w-full  bg-transparent ">
            <Slider {...settings}>
                {images.map((src, index) => (
                    <div key={index} className="w- px-   items-  bg-">
                        <img
                            src={src}
                            alt={`Logo ${index}`}
                            className="w-98  object-contain "
                        />
                    </div>
                ))}
            </Slider>
        </div>
    );
}

export default Slider2;
