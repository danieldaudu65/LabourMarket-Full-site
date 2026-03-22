import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { nigeriaStates } from '../data/state';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { HiOutlineChevronLeft } from 'react-icons/hi';
import { FaChevronRight } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Select_Location = () => {
    const location = useLocation();
    const [selectedState, setSelectedState] = useState(null);
    const navigate = useNavigate();

    const dropIn = {
        hidden: { opacity: 0, y: -20 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: {
                delay: i * 0.05,
                type: 'spring',
                stiffness: 80
            }
        })
    };

    const handleStateClick = (state) => {
        setSelectedState(state);

        // Save selected state to localStorage
        localStorage.setItem("selectedState", state.state);
    };

    const handleLgaClick = (lga) => {
        const fullLocation = `${selectedState.state}, ${lga}`;

        // Save city (LGA) to localStorage
        localStorage.setItem("selectedCity", lga);

        if (location.state?.from === 'profile') {
            // Coming from ProfileSettings
            navigate('/profile', {
                state: { location: fullLocation }
            });
        } else {
            // Default: going to Post Job
            navigate('/post-job', {
                state: {
                    state: selectedState.state,
                    city: lga
                }
            });
        }
    };

    return (
        <>
            <Navbar />
            <div className='p-4'>
                <div
                    className="p mb-4 lg:hidden flex gap-2 items-center text-[#0C67CD] cursor-pointer"
                    onClick={() => {
                        if (selectedState) {
                            setSelectedState(null); // go back to state list
                        } else {
                            navigate(-1); // actual browser back
                        }
                    }}
                >
                    <HiOutlineChevronLeft />
                    <span>Back</span>
                </div>

                <h2 className='font-bold text-lg mb-4'>
                    {selectedState ? 'Select a Local Government Area' : 'Select a State'}
                </h2>

                {!selectedState ? (
                    <div className='space-y-1'>
                        {nigeriaStates.map((item, index) => (
                            <motion.div
                                key={index}
                                custom={index}
                                variants={dropIn}
                                initial="hidden"
                                animate="visible"
                                className='p-3 border flex justify-between items-center shadow-lg border-gray-300 rounded cursor-pointer hover:bg-gray-100'
                                onClick={() => handleStateClick(item)}
                            >
                                <p>{item.state}</p>
                                <FaChevronRight className='opacity-30' />
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className='space-y-2'>
                        {selectedState.lgas.map((lga, idx) => (
                            <motion.div
                                key={idx}
                                custom={idx}
                                variants={dropIn}
                                initial="hidden"
                                animate="visible"
                                className='p-3 border flex justify-between items-center shadow-lg border-gray-300 rounded cursor-pointer hover:bg-gray-100'
                                onClick={() => handleLgaClick(lga)}
                            >
                                {lga}
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
            <Footer />
        </>
    );
};

export default Select_Location;
