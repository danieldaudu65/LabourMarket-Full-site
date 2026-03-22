import React, { useState } from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { ban, provider, regular } from '../assets';
import { Link, useNavigate } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';
import Button from '../components/Button';

const Setup = () => {
    const [selected, setSelected] = useState(null);
    const navigate = useNavigate();

    const setup_select = [
        { value: 'service_provider', image: provider, text: "As a Service Provider", sub_text: "(Artisan/Digital Creative)", link: 'select' },
        { value: 'regular_user', image: regular, text: "Regular User", sub_text: "Seeking skilled Artisans ", link: '/user/profile' },
    ];
    const handleProceedLg = () => {
        if (selected === null) {
            alert("Please select a profile type");
            return;
        }

        const selectedRole = setup_select[selected].value === "service_provider" ? "artisan" : "user";

        // Initialize profileSetup object
        const profileSetup = {
            role: selectedRole,
            service_category: null,
            specific_service: null,
        };

        localStorage.setItem("profileSetup", JSON.stringify(profileSetup));

        navigate('select', { state: { profileType: selectedRole } });
    };

    const handleProceedSm = (index) => {
        const selectedRole = setup_select[index].value === "service_provider" ? "artisan" : "user";

        const profileSetup = {
            role: selectedRole,
            service_category: null,
            specific_service: null,
        };

        localStorage.setItem("profileSetup", JSON.stringify(profileSetup));

        navigate('select', { state: { profileType: selectedRole } });
    };

    return (
        <div>
            <Navbar />
            <div
                style={{
                    backgroundImage: `url(${ban})`,
                    backgroundSize: 'cover',
                    backgroundRepeat: 'no-repeat',
                }}
                className="relative w-full lg:hidden h-[15vh] overflow-hidden"
            />

            <div className='p-4 lg:py-15 lg:px-80 lg:w'>
                <div className='mb-8'>
                    <h3 className='text-[#133157] lg:text-4xl font-bold'>
                        SET UP YOUR PROFILE
                    </h3>
                    <p className='text-[14px] mt-4 lg:text-[18px]'>
                        How would you primarily be using Labour Market ? Please note that you can always switch between profiles.
                    </p>
                </div>

                <div className='lg:flex justify-between'>
                    {setup_select.map((item, index) => (
                        <div
                            key={index}
                            onClick={() => setSelected(index)}
                            className={`cursor-pointer flex lg:gap-3 lg:flex-col lg:p-4 lg:rounded-lg lg:bg-[#133157] mb-12 relative 
                                ${selected === index ? 'lg:ring-4 lg:ring-[#F7A900]' : ''}`}
                        >
                            <img src={item.image} alt="" className='lg:w-[440px] lg:rounded-lg text-center' />
                            <div className='flex p-6 lg:py-3 bg-[#FFFAEF] lg:bg-[#FDEBC5] lg:rounded-lg text-center flex-col justify-center gap-4 lg:gap-1 text-[18px] font-semibold items-start'>
                                <p className='clear-start text-left lg:text-center w-full'>{item.text}</p>
                                <p className='leading-5 text-left lg:text-center w-full'>{item.sub_text}</p>
                            </div>

                            <div className='absolute hidden lg:block w-8 h-8 bg-white top-6 right-8 rounded-full items-center justify-center'>
                                <div className={`w-6 h-6 m-auto mt-1 rounded-full ${selected === index ? 'bg-[#F7A900]' : 'bg-gray-300'}`} />
                            </div>

                            {/* Small screens: Proceed link */}
                            <Link
                                to={item.link}
                                onClick={() => handleProceedSm(index)}
                                className='absolute lg:hidden flex items-center underline text-[#0C67CD] gap-1 bottom-2 right-3'
                            >
                                Proceed <FaChevronRight className='text-[10px]' />
                            </Link>
                        </div>
                    ))}
                </div>

                {/* Large screens: Proceed button */}
                <div className='lg:flex justify-center hidden'>
                    <Button text={'Proceed to Profile Setup'} onClick={handleProceedLg} />
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Setup;
