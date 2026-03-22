import React, { useEffect, useState } from 'react';
import { FaChevronLeft } from 'react-icons/fa';
import Pagination from './Pagination';
import Navbar from './Navbar';
import Footer from './Footer';
import ClipLoader from "react-spinners/ClipLoader";
import { apiRequest } from '../utils/api';
import Job from './Job';
import { formatTimestamp } from '../utils/TIme';
import { no_fav } from '../assets';
import { useNavigate } from 'react-router-dom';

const Favourite_artisan = () => {
    const [favourites, setFavourites] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const token = localStorage.getItem("token");



    
    // fetch favourites
    const fetchFavourites = async () => {
        setLoading(true);
        const { ok, data } = await apiRequest("/user_job/view_favourite_jobs", "POST", null, token);

        if (ok) {
            setFavourites(data.jobs || []); // adjust to match backend response
        } else {
            console.error("Error fetching favourites:", data.message);
            setFavourites([]);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchFavourites();
    }, []);

    return (
        <>
            <Navbar />
            <div className='p-4 lg:px-24 lg:py-10 '>
                <div className='text-[#F7A900] lg:text-xl text-sm items-center gap-2 flex cursor-pointer'
                    onClick={() => navigate(-1)}
                >
                    <FaChevronLeft className='text-xs -mt-1' />
                    <p className='lg:text-xl'>Back to Artisan/Creatives</p>
                </div>

                <h2 className='font-bold my-3'>
                    My Favourites Jobs ({favourites.length})
                </h2>

                {loading ? (
                    <div className='flex justify-center items-center h-40'>
                        <ClipLoader size={35} color="#F7A900" />
                    </div>
                ) : favourites.length === 0 ? (
                    <div
                        onClick={() => navigate('/jobs')}
                        className='h-[50vh] text-sm items-center justify-center gap-2 flex cursor-pointer'>
                        <img src={no_fav} alt="No favourites w-full" />
                    </div>
                ) : (
                    <div className='min-h-[50vh]'>
                        <div className='grid md:grid-cols-2  gap-4'>
                            {favourites.map((x, index) => (
                                <Job
                                    key={index}
                                    id={x._id}
                                    image={x.user_img_url}
                                    amount={x.max_budget}
                                    date={formatTimestamp(x.timestamp)}
                                    details={x.job_desc}
                                    job_title={x.job_title}
                                    location={x.state}
                                    name={x.fullname}
                                    urgent={x.is_urgent}
                                />
                            ))}
                        </div>
                        {/* Show pagination only if more than 5 favourites */}
                        {favourites.length > 5 && (
                            <div className='flex my-4 justify-center'>
                                <Pagination />
                            </div>
                        )}
                    </div>
                )}
            </div>
            <Footer />
        </>
    );
}

export default Favourite_artisan;
