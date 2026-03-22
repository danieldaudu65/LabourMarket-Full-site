import React from 'react';
import { useNavigate } from 'react-router-dom';


const Ready = () => {
    const navigate = useNavigate()
    return (
        <div className='bg-[#0C67CD] lg:py-20 p-6 text-center flex flex-col justify-center items-center'>
            <h2 className='font-bold text-[18px] lg:text-[32px] text-white mb-4' >Ready to Get Started?</h2>
            <p className='text-white text-[12px] lg:text-2xl lg:mb-8'>Whether you need help or want to offer your skills, we’ve got you covered.</p>

            <div className='flex mt-6'>
                <button onClick={() => navigate('/services')} className='border lg:text-2xl text-xs  lg:px-10 lg:py-4 border-gray-400 rounded-sm mb-8 mx-2 p-2 px-4 text-[12p text-white'>Find an Artisan </button>
                <button onClick={() => navigate('/signup')} className='border lg:text-2xl text-xs lg:px-10 lg:py-4 border-gray-400 rounded-sm mb-8 mx-2 p-2 px-4 text-[12p bg-white text-[#0C67CD]'>Join as an Artisan </button>
            </div>
        </div>
    );
}

export default Ready;
