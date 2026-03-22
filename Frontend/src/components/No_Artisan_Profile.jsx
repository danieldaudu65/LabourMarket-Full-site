import React from 'react';
import { lock } from '../assets';

const No_Profile = ({onClose , onNext}) => {
  return (
    <div className='bg-white flex justify-center items-center flex-col m-2 rounded-md'>
      <p className='pt-4 font-bold text-lg'>No Artisan Profile</p>
      <p className='p-4 text-center p-6'>Sorry you cannot message or call this job poster as you do not have an Artisan profile. To chat or call please create an artisan profile.</p>
    

      <div className='flex w-full'>
        <button onClick={onClose} className=' flex w-full border justify-center py-4 font-semibold mt-8 border-gray-200' >Cancel</button>
        <button onClick={onNext}  className=' flex w-full border justify-center text-[#0C67CD] py-4 font-semibold mt-8 border-gray-200'>Create Profile</button>
      </div>
    </div>
  );
}

export default No_Profile;
