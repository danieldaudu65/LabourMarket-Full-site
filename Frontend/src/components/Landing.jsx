import React, { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';
import { IoLocationOutline } from "react-icons/io5";
import { l1, l2, l3, l4, l5, l6, l7 } from '../assets';
import SliderS from './Slider';
import { CiSearch } from 'react-icons/ci';
import Slider2 from './Slider2';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-scroll';
import toast from 'react-hot-toast';
import { apiRequest } from '../utils/api';

const Landing = () => {
    const pathname = window.location.pathname;

    const [showDropdown, setShowDropdown] = useState(false);
    const [query, setQuery] = useState('');

    const navigate = useNavigate()
    const ServicePage = pathname.includes('/services');
    const JobPage = pathname.includes('/jobs');

    const suggestions = ["Plumber", "Hairdresser", "Web Developer", "Painter", "Electrician"];

    const handleSelect = (option) => {
        setQuery(option);
        setShowDropdown(false);
        navigate(`/search?query=${option}`);
    };

    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState([]);

    // new state for location dropdown
    const [showStates, setShowStates] = useState(false);
    const [selectedState, setSelectedState] = useState('All Nigeria');


    const statesInNigeria = [
        "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
        "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
        "FCT - Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
        "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun",
        "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
    ];
    const handleSearch = async () => {
        const searchQuery = query.trim();
        if (!searchQuery) return toast.error("Enter a search keyword");

        setLoading(true);
        try {
            const response = await apiRequest(
                '/user_artisan/not_logged_in_search_artisans',
                'POST',
                {
                    search_string: searchQuery,
                    pagec: 1,
                    location: selectedState === 'All Nigeria' ? '' : selectedState,
                }
            );

            console.log("Search response:", response);

            setLoading(false);

            // Access the inner data
            const data = response.data;

            if (data.status === "ok" && data.artisans?.length > 0) {
                setResults(data.artisans);
                navigate(
                    `/search?query=${encodeURIComponent(searchQuery)}&state=${encodeURIComponent(selectedState)}`,
                    { state: { artisans: data.artisans } } // ✅ pass artisans as route state
                );
            } else {
                toast.error("No artisans found");
                setResults([]);
            }
        } catch (err) {
            console.error(err);
            setLoading(false);
            toast.error("Error fetching results");
        }
    };

    if (ServicePage) {
        return (
            <div className='flex flex-col bg-[#E9F2FF] py-8 md:pt-30'>
                <div >
                    <div className='w-full flex flex-col items-center justify-center'>
                        <h2 className='md:text-5xl lg:w-full text-center md:leading-normal leading-5 w-[70%] m-auto text-[20px] font-bold'>
                            Are you an Artisan/Digital Creative? Get Discovered
                        </h2>
                        <p className='text-xl lg:text-2xl  lg:w-[60%] lg:mb-8  w-[90%] m-auto text-[14px] text-center mt-4'>
                            Join hundreds of professionals who are getting new customers every day on Labour Market. It’s free and easy to sign up.                        </p>
                    </div>
                    <div className='md:hidden mt-8'>
                        <SliderS />
                    </div>
                    <div className='md:flex hidden mt-8 '>
                        <Slider2 />
                    </div>
                    <div className='flex justify-center items-center lg:mt-8'>

                        <div className='flex w-full justify-center px-3 my-8 gap-3'>

                            <button
                                onClick={() => navigate('/signup')}
                                className='flex w-62 lg:text-xl lg:mx-2  bg-[#0C67CD] self-end justify-center bg-[] py-3 px-4 text-white items-center'>
                                Join as an Artisan
                            </button>
                            <button
                                onClick={() => navigate('/jobs')}
                                className='flex w-62 lg:text-xl lg:mx-2 self-end justify-center border text-[0C67CD] border-[#0C67CD] py-3 bg-transparent px-4 text- rou items-center'>
                                Explore Jobs
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        );
    }

    if (JobPage) {
        return (
            <div className='flex flex-col bg-[#133157] md:px-45 py-8 md:py-30'>
                <div>
                    <div className='w'>
                        <h2 className='md:text-7xl text-center text-white md:leading-normal leading-5 w-[80%] m-auto text-[20px] font-bold'>
                            Find skilled artisans and digital creatives ready to work
                        </h2>
                        <p className='text-xl text text-gray-300 md:w-[60%] w-[80%] m-auto text-[14px] text-center mt-4'>
                            Post your job on Labour Market today. It’s free, fast, and connects you with trusted professionals in minutes.                                                </p>
                    </div>
                    <div className='md:hidden mt-8'>
                        <SliderS />
                    </div>
                    <div className='flex w-full lg:m-auto  lg:mt-12 justify-center md:w-fit my-8 gap-3'>

                        <button
                            onClick={() => navigate('/post-job')}
                            className='flex lg:w-42 text-sm bg-[#F7A900] self-end justify-center bg-[] py-3 px-4 text-white items-center'>
                            Post a Job
                        </button>

                        <button
                            onClick={() => navigate('/services')}
                            className='flex lg:w-fit text-sm self-end justify-center border text-[#F7A900] border-[#F7A900] py-3 bg-transparent px-4 text- rou items-center'>
                            Explore Artisans/Creatives
                        </button>
                    </div>
                </div>

            </div>
        );
    }


    return (
        <div className='flex flex-col md:px-35 md:py-30'>
            <div className='md:flex gap-12 px-4 pt-10'>
                <div>
                    <h2 className='md:text-6xl md:leading-22 leading-10 text-[28px] font-bold'>
                        Skip the Stress.
                        <br />
                        Find <span className='text-[#F7A900]'>Artisans/Creative</span><br /> in few clicks.
                    </h2>
                    <p className='lg:text-xl text-md md:w-[80%] text-[#323232] mt-2 lg:mt-8'>
                        Discover and hire verified local artisans and digital creatives, from hairdressers to Web developers, right when you need them.
                    </p>

                    {/* Search box */}
                    <div className='flex w-full items-center md:w-fit md:mt-18 my-8 gap-3'>
                        <div className='flex relative md:flex-row flex-col-reverse gap-3'>
                            {/* search input */}
                            <div className="flex gap-2 lg:w-92 items-center border border-gray-300 rounded px-3 py-4 md:py-2">
                                <CiSearch className='text-black text-lg' />
                                <input
                                    type="search"
                                    placeholder="Search for an Artisan near you"
                                    className="w-full text-[12px] placeholder:text-[17px] outline-none"
                                    value={query}
                                    onChange={(e) => {
                                        setQuery(e.target.value);
                                        setShowDropdown(true);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault(); // prevent page reload
                                            handleSearch();
                                        }
                                    }}
                                />

                            </div>

                            {showDropdown && (
                                <ul className="absolute left-0 right-0 top-28 bg-white border border-gray-200 shadow-md rounded mt-1 max-h-48 overflow-y-auto z-10">
                                    {suggestions
                                        .filter(item => item.toLowerCase().includes(query.toLowerCase()))
                                        .map((item, idx) => (
                                            <li
                                                key={idx}
                                                className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                                                onClick={() => handleSelect(item)}
                                            >
                                                {item}
                                            </li>
                                        ))}
                                </ul>
                            )}

                            {/* Location dropdown */}
                            <div
                                onClick={() => setShowStates(!showStates)}
                                className='flex w-42 bg-[#FFC13B] p-3 px-3 justify-between items-center cursor-pointer relative'
                            >
                                <div className='flex gap-2 items-center'>
                                    <IoLocationOutline className='text-[18px]' />
                                    <p>{selectedState}</p>
                                </div>
                                <FaChevronDown className={`text-[12px] transition-transform ${showStates ? 'rotate-180' : ''}`} />

                                {showStates && (
                                    <ul className='absolute top-12 left-0 right-0 bg-white border border-gray-200 shadow-lg rounded-md max-h-60 overflow-y-auto z-20'>
                                        {statesInNigeria.map((state, i) => (
                                            <li
                                                key={i}
                                                className='px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm'
                                                onClick={() => {
                                                    setSelectedState(state);
                                                    setShowStates(false);
                                                }}
                                            >
                                                {state}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={() => handleSearch()}
                            disabled={loading}
                            className='flex w-42 self-end justify-center bg-[#0C67CD] py-3 px-4 text-white items-center disabled:opacity-60'
                        >
                            {loading ? "Searching..." : "Search"}
                        </button>
                    </div>
                </div>

                {/* right images */}
                <div className='hidden items-center -mt-12 gap-4 xl:flex'>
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
            </div>

            <div className='md:hidden'>
                <SliderS />
            </div>
        </div>
    );
};


export default Landing;