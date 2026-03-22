import React, { useEffect, useState } from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { abg, apfp, defaultimage, eb2, edit, no_job, setting, verify } from '../assets';
import { useNavigate } from 'react-router-dom';
import Loader from '../components/Loader'; // ✅ Make sure you have this component
import { apiRequest } from '../utils/api'; // ✅ Assuming you have this helper
import Job from '../components/Job';
import { formatTimestamp } from '../utils/TIme';
import ServiceInNeedC from '../components/ServiceInNeedC';

import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ModalWrapper from '../components/modalParent';
import GetVerified from './GetVerified';
import VerificationProfile from '../components/VerificationProfile';

const token = localStorage.getItem("token"); // moved here for reuse

const UserProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allArtisan, setAllArtisans] = useState([])
  const [openVerifyModal, setOpenVerifyModal] = useState(false)
  const [userSub, setUserSub] = useState(null);


  const [openNonVerificationModal, setOpenNonVerificationModal] = useState(false)


  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedUserSub = localStorage.getItem("user_sub");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Invalid user data in localStorage", err);
      }
    }
    if (storedUserSub) {
      try {
        setUserSub(JSON.parse(storedUserSub));
      } catch (err) {
        console.error("Invalid user data in localStorage", err);
      }
    }
  }, []);


  const artisanSliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 4, // default on desktop
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1024, // below lg
        settings: {
          slidesToShow: 2, // ✅ 2 per screen on small
          slidesToScroll: 1,
        },
      },
    ],
  };

  useEffect(() => {
    const fetchArtisans = async () => {
      try {
        const token = localStorage.getItem("token");
        let endpoint = token
          ? "/user_artisan/view_artisans"
          : "/user_artisan/not_logged_in_view_artisans";

        const { ok, data } = await apiRequest(endpoint, "POST", {}, token);

        if (ok && data.status === "ok") {
          setAllArtisans(data.artisans || []);
          // setFilteredArtisans(data.artisans || []);
        } else {
          console.error("Error fetching artisans:", data.message || data);
        }
      } catch (err) {
        console.error("Failed to fetch artisans:", err);
      }
    };

    fetchArtisans();
  }, []);
  const fetchJobs = async (userId, token) => {
    if (!userId || !token) return;

    setLoading(true);
    const { ok, data } = await apiRequest(
      "/user_job/view_user_jobs",
      "POST",
      { _id: userId },
      token
    );

    if (ok) {
      setJobs(data.jobs || []);
    } else {
      console.error("Error fetching jobs:", data.message);
    }
    setLoading(false);
  };



  const handleCheckVerificatino = () => {
    if (!userSub) {
      toast.error("Please subscribe first to get verified");
      setOpenNonVerificationModal(true);
      return;
    }

    if (userSub.plan?.toLowerCase() === "elite") {
      setOpenVerifyModal(true);
    } else {
      // toast("Upgrade to Elite plan to get verified");
      setOpenNonVerificationModal(true);
    }

  };


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (user?._id && token) {
      fetchJobs(user._id, token);
    }
  }, [user]); // runs once user is set


  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader loading={loading} />
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className='relative'>
        {/* Background banner */}
        <div
          style={{
            backgroundImage: `url(${user?.background_img_url || eb2})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
          className="w-full h-[20vh]  lg:h-[30vh] overflow-hidden"
        >
        </div>
        {/* Profile Info */}
        {/* Profile Info */}
        <div className='lg:flex lg:justify-between lg:w-full'>

          <div className="relative w-full  flex  item-start px-4 lg:p-0 item-left lg:flex-row lg:text-left lg:items-start lg:px-42">
            {/* Profile Pic */}
            <img
              src={user?.img_url || defaultimage}
              alt="profile"
              className="w-26 h-26 lg:w-52 lg:h-52  rounded-full object-cover border-4 border-white -mt-10 z-30 lg:-mt-20 lg:mr-6"
            />

            {/* User Info */}
            <div className="flex flex-col lg:flex-row-reverse items-start lg:-mt-10 text-xs lg:text-base">

              {
                !user?.is_verified && (
                  <p
                    onClick={handleCheckVerificatino}
                    className="text-red-500 cursor-pointer -mt-6 lg:mt-12 top-0 right-0 ml-2 font-bold mb-4 bg-red-300 p-1 w-fit px-2 text-[10px] rounded-full">
                    Build Trust, Get Verified
                  </p>
                )
              }
              <div>

                <div className="flex  lg:items-start lg:gap">
                  {user?.is_verified  && < img src={verify} className='w-6 h-6 items-center justify-center' alt="" /> }
                  <h1 className="font-bold lg:mt-12 text-sm  ml-2 lg:text-2xl lg:ml-0">{user?.fullname || "Guest User"}</h1>
                </div>
                <div className="flex gap-2 lg:flex-col font-light italic ml-3 lg:ml-0">
                  <p>{user?.email || "No email available"}</p>
                  <p>{user?.phone_no || ""}</p>
                </div>

                {
                  user?.role !== "artisan" && (
                    <h1
                      onClick={() => navigate('/signup/setup')}
                      className="font-bold text-blue-600 lg:hidden underline mt-2 text-sm ml-3 lg:ml-0 cursor-pointer"
                    >
                      Create an artisan profile
                    </h1>)

                }

              </div>
            </div>

            {/* Edit & Settings */}
            <div className="flex gap-1 lg:gap-6 absolute right-4 -top-10 lg:-top-20 lg:right-20 lg:ml-auto">
              <img src={edit} alt="edit" onClick={() => navigate('edit')} className="cursor-pointer  lg:w-16 w-6 mx-1" />
              <img src={setting} alt="settings" onClick={() => navigate('/profile/settings')} className="  lg:w-16 w-6 cursor-pointer" />
            </div>
          </div>

          {
            user?.role !== "artisan" && (
              <h1
                onClick={() => navigate('/signup/setup')}
                className="font-bold text-blue-600 underline hidden lg:block mt-2 text-sm w-fit cursor-pointer"
              >
                Create an artisan profile
              </h1>
            )
          }

        </div>

        <p className='mt-6 text-left  lg:text-2xl lg:px-42 lg:mt-18  font-bold mx-4'>Jobs posted by me ({jobs.length})</p>
        {jobs.length === 0 ? (
          <div
            className='flex w-full justify-center items-center my-10 mb-22 cursor-pointer'
            onClick={() => navigate('/post-job')}
          >
            <img src={no_job} alt="no jobs" />
          </div>
        ) : (
          <div className="space-y-4 lg:px-22 grid lg:grid-cols-2 my-18 mx-4">
            {jobs.map((x, index) => (
              <Job
                key={index}
                mode="profile"
                id={x._id}
                image={x.user_img_url}
                amount={x.max_budget}
                date={formatTimestamp(x.timestamp)}
                details={x.job_desc}
                job_title={x.job_title}
                location={x.state}
                name={x.fullname}
                urgent={x.is_urgent} a
              />
            ))}
          </div>
        )}

        <div className="mt-8 lg:px-22 px-4">
          <h2 className="font-bold text-lg mb-4">Artisans</h2>
          <Slider {...artisanSliderSettings}>
            {allArtisan.map((artisan, index) => (
              <div key={artisan._id || index} className="">
                <ServiceInNeedC
                  _id={artisan._id}
                  image={artisan.img_url || "/placeholder.jpg"}
                  name={artisan.fullname}
                  text={artisan.short_desc || "No description available"}
                  amount={artisan.min_service_charge || "N/A"}
                  star={artisan.rating || 0}
                  like={artisan.no_of_ratings || 0}
                />
              </div>
            ))}
          </Slider>
        </div>

        <Footer />
      </div>


      {/*  Open modal for when a user is not subscirbe to Elite */}
      <ModalWrapper isOpen={openNonVerificationModal} onClose={() => setOpenNonVerificationModal(false)}>
        <VerificationProfile onClose={() => setOpenNonVerificationModal(false)} />
      </ModalWrapper>


      {/* Open modal for when a user is subscribed to Elite */}
      <ModalWrapper isOpen={openVerifyModal} onClose={() => setOpenVerifyModal(false)}>
        <GetVerified
          onClose={() => setOpenVerifyModal(false)}
          onNext={() => navigate('/user/profile')}
        />
      </ModalWrapper>
    </div>
  );
}

export default UserProfile;
