import React from 'react';
import { lock } from '../assets';





const Access_Restrict = ({onClose , onNext}) => {
  return (
    <div className='bg-white flex justify-center  items-center flex-col m-2  rounded-md'>
      <img className='mt-6 mb-2' src= {lock} alt="" />
      <p>Access Restricted</p>
      <p className='p-4 text-black  text-left px-8 border-gray-300'>You need a subscription to view contact details or start a chat. Choose a Plan that fits you best - starting from just <span className='font-bold'>₦500/week</span></p>
      <ul className='list-disc'>
        {['Access to trusted Labour near you' , 
            'Get direct phone number for call',
            'Access job postings near you',
            'Add social media links'
        ].map((item ,index) =>(
            <li className='text-gray-500' key={index}>{item}</li>
        )) }
      </ul>

      <div className='flex w-full'>
        <button onClick={onClose} className=' flex w-full border justify-center py-4 text-black font-semibold mt-8 border-gray-200' >Cancel</button>
        <button onClick={onNext}  className=' flex w-full border justify-center text-[#0C67CD] py-4 font-semibold mt-8 border-gray-200'>View Plans</button>
      </div>
    </div>
  );
}

export default Access_Restrict;
