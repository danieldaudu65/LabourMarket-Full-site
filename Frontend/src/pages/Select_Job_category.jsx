import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { HiOutlineChevronLeft } from "react-icons/hi";
import { hardJobs, softJobs } from '../data';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';

const Select_Job_category = () => {
    const [activeTab, setActiveTab] = useState('soft');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [viewState, setViewState] = useState('list');
    const navigate = useNavigate();
    const location = useLocation();


    const data = activeTab === 'soft' ? softJobs : hardJobs;

    const handleCategoryClick = (category) => {
        setSelectedCategory(category);
        setViewState('skills-in'); // Save service category
        localStorage.setItem("serviceCategory", category.title);
    };

    const handleBack = () => {
        setViewState('skills-out');
        setTimeout(() => {
            setSelectedCategory(null);
            setViewState('list');
        }, 300);
    };

    const handleSkillClick = (skill) => {

        localStorage.setItem("specificService", skill);

        if (location.state?.from === 'profile') {
            // Coming from ProfileSettings
            navigate('/profile', {
                state: {
                    category: selectedCategory.title,
                    service: skill,
                },
            });
        } else {
            // Default: going to Post Job
            navigate('/post-job', { state: { category: skill } });
        }
    };

    return (
        <>
            <Navbar />



            <div className="flex flex-col lg:flex-row lg:h-screen">
                {/* Left Side */}
                <div className="w-full lg:w-1/2 p-4">
                    {/* Top Heading */}
                    {!selectedCategory && (
                        <>
                            <div className="p mb-4 lg:hidden flex gap-2 items-center text-[#0C67CD] cursor-pointer" onClick={() => navigate(-1)}>
                                <HiOutlineChevronLeft />
                                <span>Back</span>
                            </div>
                            <h3 className="text-black text-lg font-bold mb-2">Select a Job Service Category</h3>

                            {/* Tabs */}
                            <div className="relative w-full max-w-sm mb-6">
                                <div
                                    className="absolute bottom-0 h-1 bg-[#F7A900] transition-all duration-300"
                                    style={{
                                        width: '4rem',
                                        left: activeTab === 'hard' ? '25%' : '75%',
                                        transform: 'translateX(-50%)',
                                    }}
                                />
                                <div className="flex">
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
                        </>
                    )}

                    {/* Show category list only if no category is selected */}
                    {viewState === 'list' && (
                        <div className="space-y-3">
                            {data.map((category, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleCategoryClick(category)}
                                    className="flex justify-between items-center p-4 shadow border border-gray-100 rounded hover:bg-gray-50 cursor-pointer"
                                >
                                    <h3 className="font-semibold text-sm">{category.title}</h3>
                                    <ChevronRight className="w-4 h-4" />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* If category is selected, show skill list instead */}
                    {selectedCategory && (
                        <div
                            className={`transition-all duration-300 ${viewState === 'skills-in' ? 'animate-slide-in-left' : ''
                                } ${viewState === 'skills-out' ? 'animate-slide-out-right' : ''}`}
                        >
                            {/* Back for mobile */}
                            <button onClick={handleBack} className="mb-4 flex items-center gap-2 text-blue-600 lg:hidden">
                                <ArrowLeft className="w-4 h-4" /> Back
                            </button>

                            <h3 className="text-[#133157] text-2xl font-bold mb-2">Select a specific skill</h3>
                            <p className="text-sm text-gray-700 mb-4">Choose the skill that best describes your service</p>

                            <div className="flex flex-col gap-2">
                                {selectedCategory?.skills.map((skill, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSkillClick(skill)}
                                        className="flex justify-between items-center p-4 shadow border border-gray-100 rounded hover:bg-gray-50 cursor-pointer text-sm font-medium"
                                    >
                                        {skill}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right side for large screens only */}
                {selectedCategory && (
                    <div className="hidden lg:block w-1/2 p-6">
                        <h3 className="text-[#133157] text-2xl font-bold mb-2">Select a specific skill</h3>
                        <p className="text-sm text-gray-700 mb-4">Choose the skill that best describes your service</p>

                        <div className="flex flex-col gap-2">
                            {selectedCategory?.skills.map((skill, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSkillClick(skill)}
                                    className="flex justify-between items-center p-4 shadow border border-gray-100 rounded hover:bg-gray-50 cursor-pointer text-sm font-medium"
                                >
                                    {skill}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <Footer />
        </>
    );
};

export default Select_Job_category;
