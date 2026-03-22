import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { apiRequest } from "../utils/api";
import Loader from "./Loader";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const CinemaBanner = () => {
    const [adverts, setAdverts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAdverts = async () => {
            try {
                const { ok, data } = await apiRequest("/user_advert/view_adverts", "POST", {});
                if (ok && data.adverts?.length > 0) setAdverts(data.adverts);
                else toast.error(data?.msg || "No active adverts found");
            } catch (err) {
                console.error("Error fetching adverts:", err);
                toast.error("Failed to load adverts");
            } finally {
                setLoading(false);
            }
        };
        fetchAdverts();
    }, []);

    if (loading) return <Loader />;
    if (adverts.length === 0)
        return <div className="text-center text-gray-500 py-10">No active adverts available</div>;

    const settings = {
        dots: true,
        infinite: true,
        autoplay: true,
        autoplaySpeed: 4000,
        speed: 800,
        slidesToShow: 1,
        slidesToScroll: 1,
        arrows: false,
        pauseOnHover: true,
    };

    const handleAdClick = (ad) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please log in to continue");
            navigate("/login");
            return;
        }

        // ✅ If logged in, pass the full ad object
        navigate("/cinema", { state: ad });
    };

    return (
        <div className="w-full py-8 my-8 mt-12">
            <Slider {...settings}>
                {adverts.map((ad, index) => (
                    <div key={index} onClick={() => handleAdClick(ad)}>
                        <img
                            src={ad.banner_img_url}
                            alt={ad.title || "Advert"}
                            className="w-full h-[250px] lg:h-[400px] object-cover rounded-2xl shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer"
                        />
                    </div>
                ))}
            </Slider>
        </div>
    );
};

export default CinemaBanner;
