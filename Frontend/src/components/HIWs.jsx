import React from 'react';
import { h1, h2, h3 } from '../assets';

const HIWs = () => {

    const HIW = [
        {
            image: h1,
            no: 1,
            step: "Search",
            text: "Enter your location and the type of service you need."
        },
        {
            image: h2,
            no: 2,
            step: "Browse",
            text: "View profiles, ratings, and service offerings of nearby artisans/creatives."
        },
        {
            image: h3,
            no: 3,
            step: "Connect",
            text: "Call, chat, or book directly through the platform."
        },
    ]

    return (
        <div className='bg-[#E9F2FF] w-full flex flex-col justify-center items-center lg:px-40 p-12'>
            <h2 className='font-extrabold text-[20px] lg:text-3xl mb-8 text-center items-center m-auto w-full'>How it Works</h2>
            <div className='flex md:mx-auto justify-between gap-20 lg:flex-row flex-col'>
                {
                    HIW.map((item, index) => (
                        <div key={index} className='flex w-[100%] lg:w-[30%] m-auo items- bg-bl my-4 mb-8 relative flex-col gap-4'>
                            <div className='relative'>
                                <div className='absolute text-white rounded-full bg-[#E68E09] -top-3 -right-3 px-2 h-8 w-8 lg:w-14 lg:h-14 lg:-top-5 lg:-right-6 lg:text-[20px] flex items-center justify-center'>{item.no}</div>
                                <img className='w-full lg:w-[430px]' src={item.image} alt="" />
                            </div>
                            <div>
                                <p className='font-bold md:text-2xl text-[#133157] '>{item.step}</p>
                                <p className='md:text-xl'>{item.text}</p>
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
    );
}
export default HIWs;
