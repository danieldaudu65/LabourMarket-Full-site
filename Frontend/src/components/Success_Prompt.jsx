import React from 'react';
import { success2 } from '../assets';
import { FaTimes } from 'react-icons/fa';

const Success_Prompt = ({ sub, onClose }) => {


    return (
        <div className='text-center relative bg-white flex justify-center items-center flex-col p-4 px-5 m-2 ps-6 rounded-2xl'>
            <  p className='font-semibold my-4 '>Subscription Succesfull</p>
            <img src={success2} alt="" />
            <p className=' mt-4'>You have successfully subscribed to the start Start monhly pack</p>


            <div
                onClick={ onClose}
                className='absolute top-2 right-4 rounded-full border border-red-400 text-red-500 p-1'>
                <FaTimes className='font-light text-xs' />
            </div>
        </div>
    );
}

export default Success_Prompt;
