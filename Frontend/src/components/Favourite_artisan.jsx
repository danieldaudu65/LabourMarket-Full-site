import React, { useEffect, useState } from 'react';
import { FaChevronLeft } from 'react-icons/fa';
import ServiceInNeedC from './ServiceInNeedC';
import Pagination from './Pagination';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api'; // ✅ adjust path if different
import ClipLoader from 'react-spinners/ClipLoader';
import toast from 'react-hot-toast';
import { no_favourite_a } from '../assets';

const Favourite_artisan = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [favourites, setFavourites] = useState([]);
    const [count, setCount] = useState(0);

    const token = localStorage.getItem("token");

    //   const token = JSON.parse(sessionStorage.getItem("userToken") || "null");

    // Fetch favourites
    const fetchFavourites = async () => {
        try {
            setLoading(true);
            const { ok, data } = await apiRequest(
                "/user_artisan/view_favourite_artisans", // ✅ endpoint
                "POST",
                {},
                token
            );

            if (!ok || data.status !== "ok") {
                toast.error(data.msg || "Failed to load favourites");
                setFavourites([]);
                setCount(0);
                return;
            }

            setFavourites(data.artisans || []);
            setCount(data.count || 0);
        } catch (error) {
            console.error("Error fetching favourites:", error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavourites();
    }, []);

    return (
        <div className="p-4 lg:px-64 lg:py-10">
            <div
                onClick={() => navigate(-1)}
                className="text-[#F7A900] text-sm items-center gap-2 flex cursor-pointer"
            >
                <FaChevronLeft className="text-xs -mt-1" />
                <p className="lg:text-2xl">Back to Artisan/Creatives</p>
            </div>

            <h2 className="font-bold my-3 lg:text-xl">
                My Favourites ({count.toString().padStart(2, "0")})
            </h2>

            {loading ? (
                <div className="flex justify-center items-center h-40">
                    <ClipLoader color="#F7A900" size={30} />
                </div>
            ) : count === 0 ? (

                <div className="flex flex-col items-center  h-[55vh] justify-center ">
                    <a href="/services">
                        <img
                            src={no_favourite_a}
                            alt=''
                            className='w-full lg:w-full'
                        />
                    </a>
                </div>
            ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {favourites.map((frv, idx) => (
                        <ServiceInNeedC
                            key={frv._id || idx}
                            image={frv.img_url || "/default-avatar.png"}
                            // like={true} // since they’re favourites
                            name={frv.fullname}

                            _id={frv._id}
                            text={frv.short_desc || "No description available"}
                            amount={frv.min_service_charge || "N/A"}
                            star={frv.rating || 0}
                            like={frv.no_of_ratings || 0}
                        />
                    ))}

                    {/* ✅ Show pagination only if > 6 favourites */}
                    {favourites.length > 6 && (
                        <div className="flex lg:hidden my-4 justify-center">
                            <Pagination />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Favourite_artisan;
