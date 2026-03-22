import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { hardJobs, softJobs } from '../data';
import { ban, su3, su4 } from '../assets';

const JobSelector = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // Grab previous selection
    const previousSelection = location.state?.profileType || null;

    const [activeTab, setActiveTab] = useState('soft');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [viewState, setViewState] = useState('list');
    const [currentImage, setCurrentImage] = useState(su3);

    const handleSkillClick = (skill) => {
        // Retrieve existing object
        const profileSetup = JSON.parse(localStorage.getItem("profileSetup")) || {};

        // Update with category + skill
        profileSetup.service_category = selectedCategory.title;
        profileSetup.specific_service = skill;

        // Save back to localStorage
        localStorage.setItem("profileSetup", JSON.stringify(profileSetup));

        // Pass forward
        navigate(`/profile`, {
            state: profileSetup  // entire object
        });
    };

    const data = activeTab === 'soft' ? softJobs : hardJobs;

    const handleCategoryClick = (category) => {
        setSelectedCategory(category);
        setCurrentImage(su4);
        setViewState('skills-in');
    };

    const handleBack = () => {
        setViewState('skills-out');
        setCurrentImage(su3);
        setTimeout(() => {
            setSelectedCategory(null);
            setViewState('list');
        }, 400);
    };

    return (
        <>
            <div className='flex lg:h-[100vh]'>
                <div className='bg-[#133157] hidden lg:flex justify-center items-center w-[50%]'>
                    <div className='hidden items-center gap-4 xl:flex'>
                        <div
                            className={`space-y-6 flex flex-col items-center transition-all duration-500
                                ${viewState === 'skills-in' ? 'animate-slide-in-left' : ''}  
                                ${viewState === 'skills-out' ? 'animate-slide-out-right' : ''}`}
                        >
                            <img src={currentImage} className='w-full p-8 transition-all duration-500' alt="" />
                            <div className='flex gap-5 items-center'>
                                <div className='w-4 h-4 rounded-full bg-white' />
                                <div className='w-4 h-4 rounded-full bg-white' />
                                <div className='w-5 h-5 rounded-full bg-[#F7A900]' />
                                <div className='w-4 h-4 rounded-full bg-white' />
                            </div>
                        </div>
                    </div>
                </div>
                <div className='p-4 lg:py-15 relative lg:px-20 lg:w-[45%]'>
                    {viewState === 'list' && (
                        <>
                            <div>
                                <h3 className='text-[#133157] lg:text-4xl font-bold'>
                                    Set up your Arisan profile
                                </h3>
                                <p className='text-[14px] mt-4 textg lg:text-lg lg:font-semibold lg:mt-2'>
                                    Please select the general category your service falls under
                                </p>
                                <div className='absolute top-1 right-2 lg:top-16 bg-orange-400 p-2 px-4 text-white font-bold rounded-full'>
                                    1
                                </div>
                            </div>
                            <div className="relative w-full max-w-sm mx-auto my-3 mb-6">
                                <div
                                    className="absolute bottom-0 h-1 bg-[#F7A900] transition-all duration-300"
                                    style={{
                                        width: '4rem',
                                        left: activeTab === 'hard' ? '25%' : '75%',
                                        transform: 'translateX(-50%)'
                                    }}
                                />
                                <div className="flex items-start self-start text-left">
                                    <button
                                        onClick={() => setActiveTab('hard')}
                                        className={`w-1/2 text-center py-2 font-semibold ${activeTab === 'hard' ? 'text-black' : 'text-gray-500'}`}
                                    >
                                        Hard Skills
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('soft')}
                                        className={`w-1/2 text-center py-2 font-semibold ${activeTab === 'soft' ? 'text-black' : 'text-gray-500'}`}
                                    >
                                        Digital Skills
                                    </button>
                                </div>
                            </div>
                            <p className='my-4 text-[14px] px-4'>
                                Please select the general category your service falls under
                            </p>
                            <div className="space-y-4 mb-32">
                                {data.map((category, index) => (
                                    <div
                                        key={index}
                                        onClick={() => handleCategoryClick(category)}
                                        className="flex justify-between items-center p-4 shadow border border-gray-100 rounded hover:bg-gray-50 cursor-pointer"
                                    >
                                        <h3 className="font-semibold text-[14px]">{category.title}</h3>
                                        <ChevronRight className="w-5 h-5" />
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {selectedCategory && (
                        <div
                            className={`p-1 pb-32 top-0 left-0 w-full transition-opacity 
                                ${viewState === 'skills-in' ? 'animate-slide-in-left' : ''}
                                ${viewState === 'skills-out' ? 'animate-slide-out-right' : ''}`}
                        >
                            <button onClick={handleBack} className="mb-4 flex items-center gap-2 text-blue-600">
                                <ArrowLeft className="w-4 h-4" /> Back
                            </button>
                            <h3 className="text-[#133157] font-bold">Set up your Arisan profile</h3>
                            <p className='my-4 text-[14px] p'>Please select the general category your service falls under</p>
                            <div className="flex flex-col gap-2">
                                {selectedCategory.skills.map((skill, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSkillClick(skill)}
                                        className="flex hover:text-blue-600 font-semibold text-[14px] transition duration-100 ease justify-between items-center p-4 shadow border border-gray-100 rounded hover:bg-gray-50 cursor-pointer"
                                    >
                                        {skill}
                                    </button>
                                ))}
                            </div>
                            <div className='absolute top-1 right-2 bg-orange-400 p-2 px-4 text-white font-bold rounded-full'>
                                2
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default JobSelector;
