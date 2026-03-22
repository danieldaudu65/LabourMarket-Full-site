import React from 'react';
import { l1, l2, l3, l4, l5, l6, l7 } from '../assets';
import SliderS from './Slider';
import Slider2 from './Slider2';
import { useNavigate } from 'react-router-dom';

const Discover = () => {

    const navigate = useNavigate()
    return (
        <div className='p-6 bg-[#E9F2FF]'>
            <div className='text-center'>
                <h2 className='w-[70%] m-auto font-bold text-lg lg:text-4xl lg:mt-8 lg:mb-6 leading-5 mb-2' >Are you an Artisan/Digital Creative? Get Discovered</h2>
                <p className=' mb-8 lg:text-xl lg:mt-4 lg:font- lg:w-[40%] m-auto'>Join hundreds of professionals who are getting new customers every day on Labour Market. It’s free and easy to sign up.</p>
            </div>


            <div className=' items-center lg:hidden  gap-4  flex'>
                <div className='space-y-3'>
                    <img src={l1} className='w-72' alt="" />
                    <img src={l2} className='w-72' alt="" />
                </div>
                <div className='space-y-3'>
                    <img src={l3} className='w-72' alt="" />
                    <img src={l4} className='w-72' alt="" />
                    <img src={l5} className='w-72' alt="" />
                </div>
                <div className='space-y-3'>
                    <img src={l6} className='w-72' alt="" />
                    <img src={l7} className='w-72' alt="" />
                </div>
            </div>
            {/* <div className='lg:hidden'>
                <SliderS />
               
            </div> */}
            <div className='hidden lg:block'>
                <Slider2 />
            </div>

            <button
                onClick={() => navigate('/signup')}
                className='bg-[#0C67CD] m-auto flex justify-center lg:text-2xl lg:fon lg:my-10 lg:py-6 lg:px-10 mt-8 text-white px-8  py-2 rounded-md '>Join as an Artisan</button>
        </div>
    );
}

export default Discover;
