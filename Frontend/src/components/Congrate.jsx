import React from 'react';
import { useNavigate } from 'react-router-dom'; // Make sure you are using React Router
import { congrat } from '../assets';
import Button from './Button';

const Congrate = () => {
    const navigate = useNavigate();

    const handleExplore = () => {
        localStorage.setItem('signedin', 'true');
        localStorage.removeItem('profileSetup')
        navigate('/');
    };

    return (
        <div className='bg-white rounded-2xl shadow-xl w-full  flex'>
            {/* Left side - Image */}
            <div className='bg-[#0C67CD] rounded-l-2xl w-1/2 flex justify-center items-center'>
                <img src={congrat} className='w-32' alt="Congratulations" />
            </div>

            {/* Right side - Text */}
            <div className='w-1/2 p-6 text-center text-[10px] flex flex-col justify-center'>
                <h2 className='font-bold mb-4 text-[16px]'>Congratulations</h2>
                <p className='mb-4'>
                    Congratulations Jide, your profile has been successfully created.
                    <br /><br />
                    You can now explore job opportunities, connect with clients, and start getting hired for your skills — whether you're a carpenter, barber, painter, or fashion designer. Let the work begin!
                </p>
                <div className="flex justify-center">
                    <Button text={'Explore Jobs'} onClick={handleExplore} />
                </div>
            </div>
        </div>
    );
}

export default Congrate;
