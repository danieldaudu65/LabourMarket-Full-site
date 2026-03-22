'use client';

import React, { useEffect, useState } from 'react';
import Slider from 'react-slick';
import ServiceInNeedC from './ServiceInNeedC';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import toast from 'react-hot-toast';
import { apiRequest } from '../utils/api'; // your helper for API calls

const SimilarArtisan = () => {
    const [artisans, setArtisans] = useState([]);
    const [loading, setLoading] = useState(false);

    const settings = {
        dots: false,
        infinite: true,
        speed: 800,
        slidesToShow: 3,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 2500,
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 2.2,
                },
            },
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: 2,
                },
            },
        ],
    };

    const fetchArtisans = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const { ok, data } = await apiRequest('/user_artisan/view_artisans', 'POST', {}, token);

            setLoading(false);

            if (ok && data.status === 'ok') {
                setArtisans(data.artisans || []);
            } else {
                toast.error(data?.msg || 'Failed to fetch artisans');
            }
        } catch (err) {
            setLoading(false);
            toast.error('Something went wrong while fetching artisans');
        }
    };

    useEffect(() => {
        fetchArtisans();
    }, []);

    if (loading) return <p className="text-center py-4">Loading artisans...</p>;
    if (artisans.length === 0) return null; 

    return (
        <div className='px-2 lg:px-35'>
            <h2 className='font-bold mb-4'>Similar Artisans</h2>
            <div className='md:hidden'>
                <Slider {...settings}>
                    {artisans.map((artisan, index) => (
                        <div key={index}>
                            <ServiceInNeedC
                                _id={artisan._id}
                                amount={artisan.min_service_charge || 0}
                                image={artisan.img_url}
                                like={artisan.total_reviews || 0}
                                name={artisan.fullname}
                                star={artisan.rating || 0}
                                text={artisan.short_desc}
                            />
                        </div>
                    ))}
                </Slider>
            </div>

            <div className='lg:grid mb-6 grid-cols-2 hidden lg:grid-cols-4 '>
                {artisans.map((artisan, index) => (
                    <ServiceInNeedC
                        key={index}
                        _id={artisan._id}
                        amount={artisan.min_service_charge || 0}
                        image={artisan.img_url}
                        like={artisan.total_reviews || 0}
                        name={artisan.fullname}
                        star={artisan.rating || 0}
                        text={artisan.short_desc}
                    />
                ))}
            </div>
        </div>
    );
};

export default SimilarArtisan;
