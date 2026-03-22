import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { l2, l1, l3, l4, l5, l6, l7 } from '../assets';

const SliderS = () => {
    const images = [l1, l2, l3, l4, l5, l6, l7];
    // Slick slider settings
    const settings = {
        infinite: true, // Loop through the slides
        speed: 500, // Speed of the sliding animation
        slidesToShow: 5, // Number of slides visible at once
        slidesToScroll: 1, // Number of slides to scroll at a time
        autoplay: true, // Auto-scroll the slides
        autoplaySpeed: 2000, // Time interval for auto-scroll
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
                {[...images, ...images].map((src, index) => (
                    <div key={index} className="w- px-  flex items- rounded-lg bg-">
                        <img
                            src={src}
                            alt={`Logo ${index}`}
                            className="w-42 object-contain "
                        />
                    </div>
                ))}
            </Slider>
        </div>
    );
}

export default SliderS;
