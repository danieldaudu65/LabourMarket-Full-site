import React, { useEffect, useState } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { FaChevronRight, FaStar } from 'react-icons/fa';
import { CiHeart, CiLocationOn } from "react-icons/ci";
import { call, chat, defaultimage } from '../assets';
import { apiRequest } from '../utils/api';
import { formatTimestamp } from '../utils/TIme';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
// import ModalWrapper from './ModalWrapper';
import toast from 'react-hot-toast';


import { formatNaira } from '../utils/formatCurrency';
import { FaChevronLeft } from 'react-icons/fa6';
import Call from './Call';
import Chat from './Chat';
import ModalWrapper from './modalParent';

const Features = () => {
  const pathname = window.location.pathname;
  const JobPage = pathname.includes('/jobs');
  const navigate = useNavigate();

  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [topArtisans, setTopArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userSub, setUserSub] = useState(null);
  const [showPhone, setShowPhone] = useState(false);
  const [convoChecks, setConvoChecks] = useState({});


  const token = localStorage.getItem("token");

  const fallbackImage = defaultimage;

  const handleJobChat = async (job) => {
    try {
      if (!token) {
        toast.error("Please log in first");
        return;
      }

      const storedUser_sub = JSON.parse(localStorage.getItem("user_sub"));
      setUserSub(storedUser_sub);

      const { ok, data } = await apiRequest(
        "/user_chat/check_convers",
        "POST",
        {
          conv_type: "job",
          event_id: job._id,
          job_title: job.job_title,
          job_budget: job.min_budget,
          receiver_id: job.user_id,
          receiver_name: job.fullname,
          receiver_img: job.user_img_url || "",
          sub_id: storedUser_sub?._id,
        },
        token
      );

      if (ok && data.status === "ok") {
        navigate(`/message/${data.conversation_id}?job=${job._id}`, {
          state: {
            receiver_id: job.user_id,
            receiver_img: job.user_img_url || "",
            receiver_name: job.fullname,
            free_msg_count: data.free_msg_count || 0,
            conv_type: "job",
          },
        });
      } else if (data.msg === "no active subscription found") {
        toast.error("You need an active subscription to start chat");
      } else {
        toast.error(data.msg || "Could not start chat");
      }
    } catch (err) {
      console.error("❌ Error starting job chat:", err);
      toast.error("Error starting conversation");
    }
  };


  useEffect(() => {
    const fetchData = async () => {
      try {
        if (JobPage) {
          // fetch jobs
          const { ok, data } = await apiRequest(
            "/user_job/view_featured_jobs",
            "POST",
            null,
            token
          );
          if (ok && data.jobs) {
            setFeaturedJobs(data.jobs);
          } else {
            setFeaturedJobs([]);
          }
        } else {
          // fetch artisans
          const { ok, data } = await apiRequest(
            "/user_artisan/view_top_rated_artisans",
            "POST",
            null,
            token
          );
          if (ok && data.artisans) {
            setTopArtisans(data.artisans);
          } else {
            setTopArtisans([]);
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setFeaturedJobs([]);
        setTopArtisans([]);
      }
      setLoading(false);
    };

    if (token) {
      fetchData();
    }
  }, [JobPage, token]);
  // arrow components (no need for hidden classes)
  const SamplePrevArrow = ({ className, style, onClick }) => (
    <div
      className={`${className} flex items-center justify-center bg-gray-500 rounded-full p-2`}
      style={{ ...style, left: "-20px", zIndex: 10, width: 35, height: 35 }}
      onClick={onClick}
    >
      <FaChevronLeft className="text-white text-lg" />
    </div>
  );

  const SampleNextArrow = ({ className, style, onClick }) => (
    <div
      className={`${className} flex items-center justify-center bg-gray-500 rounded-full p-2`}
      style={{ ...style, right: "-20px", zIndex: 10, width: 35, height: 35 }}
      onClick={onClick}
    >
      <FaChevronRight className="text-white text-lg" />
    </div>
  );

  // react-slick settings — arrows are enabled globally, but disabled under breakpoints
  const settings = {
    infinite: true,
    speed: 3000,
    slidesToShow: 2,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 2000,
    pauseOnHover: true,
    arrows: true,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,

    responsive: [
      {
        breakpoint: 1024,           // <= 1024px
        settings: {
          slidesToShow: 2,
          arrows: false,           // <-- hide arrows on ≤1024px
        },
      },
      {
        breakpoint: 600,            // ≤ 600px
        settings: {
          slidesToShow: 1,
          arrows: false,           // <-- hide arrows on small screens
        },
      },
    ],
  };

  // if loading or no data → show nothing
  if (loading || (JobPage && featuredJobs.length === 0) || (!JobPage && topArtisans.length === 0)) {
    return null;
  }

  return (
    <div className='p-6 lg:px-35'>
      <div className='flex items-center gap-2'>
        <div className='font-extrabold text-3xl lg:text-5xl text-orange-400'>/</div>
        <h3 className='mt-2 lg:text-xl font-semibold'>
          {JobPage ? " FEATURED JOBS" : " FEATURED ARTISANS"}
        </h3>
      </div>
      <div>
        <h2 className='mt-2 lg:text-[32px] lg:font-bold font-semibold'>
          {JobPage ? 'Urgent Job Near You' : 'Top-Rated Artisans/Digital Creatives Near You'}
        </h2>
        <p className='text-[14px] lg:text-[20px] lg:mt-4'>
          {JobPage ? '' : 'Skilled, trusted, and highly rated by the community.'}
        </p>
      </div>

      <div className='bg-blue space-x-6 mt-4'>
        <Slider {...settings}>
          {JobPage
            ? featuredJobs.map((job) => (
              <div
                onClick={() => navigate('/jobs/single-job', { state: { id: job._id } })}
                className='m-5 mx-4 lg:h- cursor-pointer'
                key={job._id}
              >
                <div className="px-2 rounded-md p-2 l lg:px-4">
                  <div className='bg-blue-200  lg:min-h-[300px] h flex flex-col justify-between lg:p-6 relative p-2 rounded-md'>
                    <div className='bg-white lg:min-h-[300px] min-h-[170px] flex flex-col justify-between lg:p-6 relative p-2 rounded-md'>
                      <div className='flex lg:p-4 gap-3'>
                        <img
                          src={job.user_img_url && job.user_img_url.trim() !== "" ? job.user_img_url : fallbackImage}
                          className='w-20 h-20 object-cover rounded-full lg:w-[140px]'
                          alt={job.fullname || "User"}
                        />
                        <div className='text-[12px] lg:ml-4'>
                          <p className='font-semibold lg:text-3xl'>{job.fullname}</p>
                          <p className='text-[#0C67CD]  lg:text-xl font-bold'>{job.job_title}</p>
                          <p className='lg:text-lg'>Budget: {formatNaira(job.min_budget)} (Fixed)</p>
                          <p className='text-[11px] line-clamp-2 lg:text-lg mt-2'>{job.job_desc}</p>
                        </div>
                      </div>
                      <div className='flex items-center justify-between text-[10px] mt-4'>
                        <div className='flex lg:text-lg lg:flex-row lg:gap-4 flex-col'>
                          <p>{formatTimestamp(job.timestamp)}</p>
                          <div className='flex items-center'>
                            <CiLocationOn />
                            <p>{job.city}</p>
                          </div>
                        </div>
                        <div className='flex w-fit gap-2'>
                          {(() => {
                            const hasActiveSub = userSub?.is_active;
                            const convExists = convoChecks[job._id];
                            const jobCreatedAt = job.timestamp;
                            const isOlderThan24h = jobCreatedAt && (Date.now() - jobCreatedAt > 24 * 60 * 60 * 1000);

                            // show Call & Chat unlocked if user is subscribed OR conversation exists OR job older than 24h
                            if (hasActiveSub || convExists || isOlderThan24h) {
                              return (
                                <>
                                  <div onClick={(e) => { e.stopPropagation(); setShowPhone(true); }}>
                                    <Call />
                                  </div>
                                  <div
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleJobChat(job);
                                    }}
                                  >
                                    <Chat />
                                  </div>
                                </>
                              );
                            }

                            // otherwise locked state
                            return (
                              <>
                                <div onClick={(e) => { e.stopPropagation(); toast.error("Subscribe to unlock calls"); }}>
                                  <Call />
                                </div>
                                <div onClick={(e) => { e.stopPropagation(); toast.error("Subscribe to chat with artisans"); }}>
                                  <Chat />
                                </div>
                              </>
                            );
                          })()}
                        </div>

                      </div>
                      {/* {job.urgent && (
                      )} */}
                      <div className='absolute flex gap-3 items-center top-1 right-1'>
                        <p className='text-[11px] text-[#E82D2D] px-1 bg-red-200'>URGENT</p>
                        <CiHeart className='p-0.5 bg-gray-100' />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
            : topArtisans.map((artisan) => (
              <div
                onClick={() => navigate('/artisan/profile/artisan', { state: { artisan_id: artisan._id } })}
                className='m-5 mx-4 cursor-pointer'
                key={artisan._id}
              >
                <div className="px-2 rounded-lg p-2 lg:px-4">
                  <div className='bg-blue-200 lg:p-12 p-4'>
                    <div className='bg-white lg:min-h-[300px] min-h-] flex flex- justify-between lg:p-6 relative p-2 gap-4 '>
                      <img
                        src={artisan.img_url && artisan.img_url.trim() !== "" ? artisan.img_url : fallbackImage}
                        className="w-24 h-24 -ml-4 lg:w-56 lg:-ml-12 lg:h-56  object-cover"
                        alt={artisan.fullname || "Artisan"}
                      />

                      <div className='flex flex-col lg:p-4 p-2 gap-3'>
                        <div className='text-[12px] w-full lg:ml-4'>
                          <p className='font-semibold lg:text-3xl'>{artisan.fullname}</p>
                          {/* <p className='text-[#0C67CD] lg:text-xl font-bold'>{artisan.specific_service}</p> */}
                          <p className='text-[12px] line-clamp-2 lg:text-lg mt-2 linc'>{artisan.short_desc}</p>
                        </div>
                        <div className='flex self-start text-xs justify-between'>

                          <p className='lg:text-lg flex '>
                            <p>{artisan.rating}</p>
                            <FaStar className="inline text-yellow-400" />
                            <p>(0)</p>
                          </p>
                          <p className='lg:text-lg ml-16 lg:ml-32'>
                            From {formatNaira(artisan.min_service_charge)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </Slider>
      </div>

      {/* 📞 Go To App Modal */}
      <ModalWrapper isOpen={showPhone} onClose={() => setShowPhone(false)}>
        <div className="bg-white rounded-lg text-center max-w-sm mx-auto">
          <h2 className="text-xl font-bold mb-3 text-gray-800 px-5 py-6">Call Feature Unavailable</h2>
          <p className="text-gray-600 mb-6 px-4">
            Calling artisans is only available on the <span className="font-semibold">Labour Market mobile app</span>.
            Please download the app to access this feature.
          </p>
          <div className="flex justify-center">
            <button
              className="w-1/2 border border-gray-300 text-black font-bold px-4 py-4"
              onClick={() => setShowPhone(false)}
            >
              Close
            </button>
            <button
              className="w-1/2 border border-gray-300 text-blue-600 font-bold px-4 py-4"
              onClick={() => window.open('/', '_blank')} // Replace with actual app download link
            >
              Get App
            </button>
          </div>
        </div>
      </ModalWrapper>

    </div>
  );
};

export default Features;
