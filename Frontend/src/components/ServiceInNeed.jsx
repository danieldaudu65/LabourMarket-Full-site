import React, { useEffect, useState } from 'react';
import ServiceInNeedC from './ServiceInNeedC';
import CinemaBanner from './CinemaBanner';
import { CiSearch } from 'react-icons/ci';
import { IoLocationOutline } from 'react-icons/io5';
import { FaChevronDown, FaHeart } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import LoadingSliderGrid from './LoadingSlider';
import { nigeriaStates } from '../data/states';
import { BsFillBagHeartFill } from 'react-icons/bs';


const ServiceInNeed = () => {
    const pathname = window.location.pathname;
    const navigate = useNavigate();
    const ServicePage = pathname.includes('/services');

    const [allArtisans, setAllArtisans] = useState([]);
    const [filteredArtisans, setFilteredArtisans] = useState([]);
    const [userFavorites, setUserFavorites] = useState([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState("All");
    const [state, setState] = useState('All Nigeria');
    const [loading, setLoading] = useState(true);

    // Load user favourites
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user?.favourite_artisans) {
            setUserFavorites(user.favourite_artisans);
        }
    }, []);

    // Fetch artisans
    useEffect(() => {
        const fetchArtisans = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem('token');
                const endpoint = token
                    ? '/user_artisan/view_artisans'
                    : '/user_artisan/not_logged_in_view_artisans';

                const { ok, data } = await apiRequest(endpoint, 'POST', {}, token);

                if (ok && data.status === 'ok') {
                    setAllArtisans(data.artisans || []);
                    setFilteredArtisans(data.artisans || []);
                } else {
                    console.error('Error fetching artisans:', data.message || data);
                }
            } catch (err) {
                console.error('Failed to fetch artisans:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchArtisans();
    }, []);

    // Filter categories dynamically
    const categories = [
        'All',
        ...Array.from(new Set(allArtisans.map(a => a.category).filter(Boolean))),
    ];

    // 🔎 Handle filtering
    useEffect(() => {
        let filtered = allArtisans;

        if (search.trim()) {
            filtered = filtered.filter(
                a =>
                    a.fullname?.toLowerCase().includes(search.toLowerCase()) ||
                    a.short_desc?.toLowerCase().includes(search.toLowerCase())
            );
        }

        if (category && category !== "All") {
            filtered = filtered.filter(
                a => a.artisan_type?.toLowerCase() === category.toLowerCase()
            );
        }


        if (state !== 'All Nigeria') {
            filtered = filtered.filter(
                a => a.state?.toLowerCase() === state.toLowerCase()
            );
        }


        setFilteredArtisans(filtered);
    }, [search, category, state, allArtisans]);

    return (
        <div className='p-4 lg:px-40'>
            {loading ? (
                <div className='flex justify-center items-center h-64'>
                    <LoadingSliderGrid />
                </div>
            ) : (
                <>
                    {ServicePage && (
                        <div className='flex flex-col lg:flex-row lg:items-center w-full my-8 gap-3'>

                            {/* 🔍 Search bar */}
                            <div className='flex w-full lg:w-[650px] items-center gap-2'>
                                <div className='relative flex-1 border border-gray-300 rounded-lg'>
                                    <CiSearch className='absolute top-4 left-3 text-gray-500 text-xl' />
                                    <input
                                        type='text'
                                        placeholder='Search for an Artisan/Digital Creative...'
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        className='w-full rounded-lg py-3 lg:py-4 pl-10 pr-3 text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-blue-500'
                                    />
                                </div>

                                {/* Mobile search button stays the same */}
                                <button className='bg-blue-600 block lg:hidden py-2 px-4 rounded-md text-white text-sm'>
                                    Search
                                </button>
                            </div>

                            {/* 📍 Location + Category + Favorites */}
                            <div className='flex flex-row lg:items-center w-full lg:w-auto gap-2'>

                                {/* Location */}
                                <div className='relative w-full lg:w-auto'>
                                    <IoLocationOutline className='absolute top-4 left-3 text-black text-lg' />
                                    <select
                                        value={state}
                                        onChange={e => setState(e.target.value)}
                                        className='border border-none outline-none rounded-lg pl-6 pr-3 py-3 lg:py-4 bg-[#FFC13B] text-sm lg:text-base w-full lg:w-auto focus:ring-2 focus:ring-blue-500'
                                    >
                                        <option value="All Nigeria">All Nigeria</option>
                                        {nigeriaStates.map((s, i) => (
                                            <option key={i} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Category */}
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className='border border-gray-300 rounded-lg px-3 py-3 lg:py-4 text-sm lg:text-base w-full lg:w-auto focus:ring-2 focus:ring-blue-500'
                                >
                                    <option value="">Service Category</option>
                                    <option value="All">All</option>
                                    <option value="hard">Hard skills</option>
                                    <option value="soft">Soft skills</option>
                                </select>

                                {/* Desktop Search button */}
                                <button className='bg-blue-600 hidden lg:block py-3 lg:py-4 px-6 lg:px-10 rounded-md text-white text-sm lg:text-base'>
                                    Search
                                </button>

                                {/* Favorites */}
                                <button onClick={() => navigate('/favorites')} className='border flex items-center gap-2 py-3 px-2 lg:px-6 rounded-md text-[10px] lg:text-base text-black border-gray-600 w-full lg:w-auto'>
                                    <p>My Favourite</p>
                                    <FaHeart className='lg:text-3xl rounded-full border border-gray-300 text-red-600' />
                                </button>
                            </div>
                        </div>
                    )}


                    {!ServicePage && (
                        <h3 className='font-bold text-lg text-[#323232] lg:text-4xl lg:mb-8'>
                            In need of these services?
                        </h3>
                    )}

                    {/* 🧑‍🔧 Artisans grid */}
                    <div className='grid mb-6 grid-cols-2 lg:grid-cols-4 gap-'>
                        {filteredArtisans.length > 0 ? (
                            filteredArtisans.map((artisan, index) => (
                                <ServiceInNeedC
                                    key={artisan._id || index}
                                    _id={artisan._id}
                                    image={artisan.img_url || '/placeholder.jpg'}
                                    name={artisan.fullname}
                                    text={artisan.short_desc || 'No description available'}
                                    amount={artisan.min_service_charge || 'N/A'}
                                    star={artisan.rating || 0}
                                    like={artisan.total_reviews || 0}
                                    isFavorite={userFavorites.includes(artisan._id)} // ✅ fixed
                                />
                            ))
                        ) : (
                            <p className='col-span-4 text-center text-gray-500'>
                                No artisans match your search.
                            </p>
                        )}
                    </div>

                    {!ServicePage && (
                        <div className='w-full mt-6'>
                            <CinemaBanner />
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ServiceInNeed;
