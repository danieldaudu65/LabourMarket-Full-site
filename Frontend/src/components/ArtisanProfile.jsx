import React, { useState, useEffect } from 'react';
import { abg, activeVerify, call, chat, defaultimage, eb2, eb3, edit, exhustedVerify, fb, ig, inactiveVerify, profile, setting, X } from '../assets';
import { FaStar } from 'react-icons/fa6';
import ModalWrapper from './modalParent';
import Access_Restrict from './Access_Restrict';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import toast from 'react-hot-toast';
import { formatNaira } from '../utils/formatCurrency';
import { view_jobs } from '../assets/Artisan';
import FeatureProfileModal from './FeatureProfileModal';
import GetVerified from '../pages/GetVerified';
import VerificationProfile from './VerificationProfile';
import Call from './Call';
import Chat from './Chat';

const ArtisanProfile = ({ artisan }) => {
    const [modalPlan, setModalPlan] = useState(false);
    const [subStatus, setSubStatus] = useState("inactive"); // "active" | "expired" | "inactive"



    const [showPhone, setShowPhone] = useState(false); // 👈 new state
    const [user, setUser] = useState(null);
    const [userSub, setUserSub] = useState(null);
    const navigate = useNavigate();

    const [openVerifyModal, setOpenVerifyModal] = useState(false);
    const [openNonVerificationModal, setOpenNonVerificationModal] = useState(false)

    // Open featured modal state 
    // 0 - closed, 
    // 1 -  unaverified starter , prompt to verify
    // 2 -  unverified starter , upgrade to higher plan
    // 3 - Activate your featured  profile as a connect plan
    // 4 - Activate your featured  profile as a Elite plan
    // 5 - Exhusted Featured for Connect plan
    // 6 - Exhusted Featured for Elite plan
    const [openFeaturedModal, setOpenFeaturedModal] = useState(0)




    useEffect(() => {
        if (artisan) {
            setUser(artisan);
        } else {
            const storedUser = JSON.parse(localStorage.getItem("user"));
            const storedUser_sub = JSON.parse(localStorage.getItem("user_sub"));
            setUser(storedUser);
            setUserSub(storedUser_sub);
        }
    }, [artisan]);

    useEffect(() => {
        const storedSub = JSON.parse(localStorage.getItem("user_sub"));
        if (!storedSub) {
            setSubStatus("inactive");
            return;
        }

        const now = Date.now();
        const expiresAt = storedSub.expires_at_timestamp;
        if (storedSub.is_active && !storedSub.is_expired && expiresAt > now) {
            setSubStatus("active");
        } else {
            setSubStatus("expired");
        }

        setUserSub(storedSub);
    }, []);

    const handleCheckVerificatino = () => {
        if (!userSub) {
            toast.error("Please subscribe first to get verified");
            openNonVerificationModal(true);
            return;
        }

        if (userSub.plan?.toLowerCase() === "elite") {
            setOpenVerifyModal(true);
        } else {
            // toast("Upgrade to Elite plan to get verified");
            setOpenNonVerificationModal(true);
        }

    };


    const handleCall = () => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please log in first");
            return;
        }

        const userSub = JSON.parse(localStorage.getItem("user_sub"));
        if (!userSub || !userSub.is_active) {
            setModalPlan(true); // no subscription
            return;
        }

        // Instead of showing phone popup, show "App only" modal
        setShowPhone(true);
    };

    const handleChat = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                alert("Please log in first");
                return;
            }

            const { ok, data } = await apiRequest(
                "/user_chat/check_convers",
                "POST",
                {
                    receiver_id: user._id,
                    receiver_name: user.fullname,
                    receiver_img: user.img_url,
                    conv_type: "artisan",
                    sub_id: userSub?._id
                },
                token
            );

            if (ok && data.status === "ok") {
                navigate(
                    `/message/${data.conversation_id}?receiver=${user._id}`,
                    {
                        state: {
                            receiver_id: user._id,
                            receiver_img: user.img_url,
                            receiver_name: user.fullname,
                            free_msg_count: data.free_msg_count || 0,
                            conv_type: "artisan"
                        },
                    }
                );
            }
            else if (data.msg === "no active subscription found" || data.msg === "insufficient message token") {
                setModalPlan(true)
            }
            else {
                toast.error(data.msg || "Could not start chat");
            }
        } catch (err) {
            console.error("❌ Error starting chat:", err);
            toast.error("Error starting conversation");
        }
    };


    if (!user) return null;

    return (
        <div className='relative'>
            {/* Background */}
            <div
                style={{
                    backgroundImage: `url(${user.background_img_url || eb3})`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover',
                }}
                className="w-full h-[20vh] lg:h-[30vh]"
            ></div>

            {/* Profile Info */}
            <div className="relative lg:mb-8 w-full lg:justify-between flex flex-col items-center text-center lg:flex-row lg:text-left lg:items-start lg:px-56">
                <div className='flex flex-col lg:flex-row items-center'>
                    <div className='relative'>
                        <div className='lg:flex lg:justify-center lg:items-center lg:flex-col'>
                            <img
                                src={user.img_url || defaultimage}
                                alt={user.fullname}
                                className="w-26 h-26 lg:w-56 lg:h-56 rounded-full object-cover border-4 border-white -mt-12 z-30 lg:-mt-24 lg:mr-6"
                            />
                            <p className='text-[#2A8D03] hidden lg:block font-bold rounded-sm p-1.5 mr-2 text-sm bg-[#BCFFA2E0]'>
                                From {formatNaira(user.min_service_charge) || 0}
                            </p>
                        </div>



                    </div>

                    <div className='absolute block right-0 top-3s lg:hidden'>
                        <p className='text-[#2A8D03] rounded-sm p-1.5 mr-2 text-[10px] bg-[#BCFFA2E0]'>
                            From {formatNaira(user.min_service_charge) || 0}
                        </p>
                    </div>
                    <div className='lg:flex lg:justify-start lg:items-start lg:flex-col'>
                        <div className='lg:flex lg:gap-4 lg:items-center'>

                            {user?.is_verified && < img src={verify} className='w-6 h-6 items-center justify-center' alt="" />}

                            <h1 className='font-bold lg:text-2xl'>{user.fullname}</h1>
                            {
                                !artisan && <p
                                    onClick={handleCheckVerificatino}
                                    className="text-red-500  hidden lg:block cursor-pointer  font-bold  bg-red-300 p-1 w-fit px-2 text-[10px] rounded-full">
                                    Build Trust, Get Verified
                                </p>
                            }
                        </div>
                        <p className='lg:text-xl'>{user.specific_service}</p>
                        <p className='flex lg:text-lg items-center gap-2 justify-center mb-4'>
                            {user.rating?.toFixed(1) || 0}
                            <div className='text-[#FFC500] flex gap-1'>
                                {Array(5).fill(0).map((_, i) => <FaStar key={i} />)}
                            </div>
                            <p> ({user.total_reviews || 0})</p>
                        </p>
                    </div>
                </div>

                {
                    !artisan && <p
                        onClick={handleCheckVerificatino}
                        className="text-red-500 block lg:hidden absolute cursor-pointer -mt-6 lg:mt-12 top-0 right-0 ml-2 font-bold mb-4 bg-red-300 p-1 w-fit px-2 text-[10px] rounded-full">
                        Build Trust, Get Verified
                    </p>
                }


                <div className='lg:flex lg:flex-col lg:justify-end lg:items-end lg:mt-8'>
                    {
                        artisan && <div className='flex justify-center items-center gap-4'>


                            <div onClick={handleCall}                           >
                                <Call />
                            </div>
                            <div onClick={handleChat}                           >
                                <Chat />
                            </div>
                        </div>
                    }
                    {
                        artisan && (
                            <div className="flex my-4 justify-center items-center">
                                {(() => {
                                    const socials = Object.entries({
                                        facebook: { icon: fb, url: user.facebook_profile_url },
                                        instagram: { icon: ig, url: user.insta_profile_url },
                                        twitter: { icon: X, url: user.twitter_profile_url },
                                    }).filter(([_, item]) => item.url && item.url.trim() !== "");

                                    const userSub = JSON.parse(localStorage.getItem("user_sub"));

                                    //  If no socials, return nothing
                                    if (socials.length === 0) return null;

                                    // Determine how many to show based on subscription
                                    let visibleSocials = socials;
                                    if (userSub?.plan?.toLowerCase() === "connect") {
                                        visibleSocials = socials.slice(0, 1);
                                    }

                                    return visibleSocials.map(([platform, item]) => (
                                        <a
                                            key={platform}
                                            href={item.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mx-2"
                                        >
                                            <img
                                                src={item.icon}
                                                alt={`${platform} icon`}
                                                className="w-8 lg:w-12 cursor-pointer hover:scale-105 transition-transform"
                                            />
                                        </a>
                                    ));
                                })()}
                            </div>
                        )
                    }


                    {
                        !artisan && <img src={view_jobs} alt='' onClick={() => navigate('/user/profile')} className='cursor-pointer' />
                    }
                </div>
            </div>

            {
                !artisan && <div className="flex gap-1 lg:gap-6 lg:hidden absolute right-3 top-2 lg:-top-20 lg:right-20 lg:ml-auto">

                    {
                        !userSub && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(1)} className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'starter') && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(2)} className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'connect' && !userSub?.profile_is_featured) && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(3)} className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'connect' && userSub?.profile_is_featured) && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(3)} className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'connect' && userSub?.profile_is_featured && userSub?.no_of_featured_profile_days_remaining === 0) && <img src={exhustedVerify} alt="edit" className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'connect' && userSub?.profile_is_featured && userSub?.no_of_featured_profile_days_remaining !== 0) && <img src={activeVerify} alt="edit" className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }

                    {
                        (userSub?.plan === 'elite' && !userSub?.profile_is_featured) && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(3)} className="cursor-pointer  lg:w-10 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'elite' && userSub?.profile_is_featured) && <img src={activeVerify} alt="edit" className="cursor-pointer  lg:w-10 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'elite' && userSub?.profile_is_featured && userSub?.no_of_featured_profile_days_remaining === 0) && <img src={exhustedVerify} onClick={() => setOpenFeaturedModal(4)} alt="edit" className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    <img src={edit} alt="edit" onClick={() => navigate('edit')} className="cursor-pointer  lg:w-10 w-6 mx-1" />
                    <img src={setting} alt="settings" onClick={() => navigate('/profile/settings')} className="  lg:w-10 w-6 cursor-pointer" />
                </div>
            }
            {
                !artisan && <div className=" gap-1 lg:gap-6 lg:flex hidden absolute right-3 top-50  lg:right-20 lg:ml-auto">

                    {
                        !userSub && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(1)} className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'starter') && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(2)} className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'connect' && !userSub?.profile_is_featured) && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(3)} className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'connect' && userSub?.profile_is_featured) && <img src={activeVerify} alt="edit" className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'connect' && userSub?.profile_is_featured && userSub?.no_of_featured_profile_days_remaining === 5) && <img src={exhustedVerify} alt="edit" className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }

                    {
                        (userSub?.plan === 'elite' && !userSub?.profile_is_featured) && <img src={inactiveVerify} alt="edit" onClick={() => setOpenFeaturedModal(4)} className="cursor-pointer  lg:w-10 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'elite' && userSub?.profile_is_featured) && <img src={activeVerify} alt="edit" onClick={() => setOpenFeaturedModal(4)} className="cursor-pointer  lg:w-10 w-6 mx-1" />
                    }
                    {
                        (userSub?.plan === 'elite' && userSub?.profile_is_featured && userSub?.no_of_featured_profile_days_remaining === 6) && <img src={exhustedVerify} alt="edit" className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    }
                    <img src={edit} alt="edit" onClick={() => navigate('edit')} className="cursor-pointer  lg:w-15 w-6 mx-1" />
                    <img src={setting} alt="settings" onClick={() => navigate('/profile/settings')} className="  lg:w-15 w-6 cursor-pointer" />
                </div>
            }



            {/* Subscription Modal */}
            <ModalWrapper isOpen={modalPlan} onClose={() => setModalPlan(false)}>
                <Access_Restrict
                    onClose={() => setModalPlan(false)}
                    onNext={() => navigate('/artisan/subscription')}
                />
            </ModalWrapper>
            <ModalWrapper isOpen={openFeaturedModal === 1} onClose={() => setOpenFeaturedModal(0)}>
                <FeatureProfileModal
                    onClose={() => setOpenFeaturedModal(0)}
                    onNext={() => navigate('/artisan/subscription')}
                    mode='unVerified'
                />
            </ModalWrapper>
            <ModalWrapper isOpen={openFeaturedModal === 2} onClose={() => setOpenFeaturedModal(0)}>
                <FeatureProfileModal
                    onClose={() => setOpenFeaturedModal(0)}
                    onNext={() => navigate('/artisan/subscription')}
                    mode='Verified + StarterPlan'
                />
            </ModalWrapper>
            <ModalWrapper isOpen={openFeaturedModal === 3} onClose={() => setOpenFeaturedModal(0)}>
                <FeatureProfileModal
                    onClose={() => setOpenFeaturedModal(0)}
                    onNext={(updatedSub) => {
                        setUserSub(updatedSub); // update state
                        toast.success("Your profile is now featured!");
                    }}
                    mode='Verified + ConnectPlan'
                />
            </ModalWrapper>
            <ModalWrapper isOpen={openFeaturedModal === 4} onClose={() => setOpenFeaturedModal(0)}>
                <FeatureProfileModal
                    onClose={() => setOpenFeaturedModal(0)}
                    onNext={(updatedSub) => {
                        setUserSub(updatedSub); // update state
                        // toast.success("Your profile is now featured!");
                    }}
                    mode='Verified + ConnectPlan'
                />
            </ModalWrapper>
            <ModalWrapper isOpen={openFeaturedModal === 5} onClose={() => setOpenFeaturedModal(0)}>
                <FeatureProfileModal
                    onClose={() => setOpenFeaturedModal(0)}
                    onNext={() => navigate('/artisan/subscription')}
                    mode='Verified + ConnectPlan + Exhusted'
                />
            </ModalWrapper>
            <ModalWrapper isOpen={openFeaturedModal === 6} onClose={() => setOpenFeaturedModal(0)}>
                <FeatureProfileModal
                    onClose={() => setOpenFeaturedModal(0)}
                    onNext={() => navigate('/artisan/subscription')}
                    mode='Verified + ElitePlan + Exhusted'
                />
            </ModalWrapper>


            {/*  Open modal for when a user is subscirbe to Elite */}
            <ModalWrapper isOpen={openVerifyModal} onClose={() => setOpenVerifyModal(false)}>
                <GetVerified
                    onClose={() => setOpenVerifyModal(false)}
                    onNext={() => {
                        onClose(); // close modal
                        fetchUserData(); // refresh data
                        navigate('/artisan/profile'); // navigate
                    }}
                />
            </ModalWrapper>

            {/*  Open modal for when a user is not subscirbe to Elite */}
            <ModalWrapper isOpen={openNonVerificationModal} onClose={() => setOpenNonVerificationModal(false)}>
                <VerificationProfile onClose={() => setOpenNonVerificationModal(false)}  />
            </ModalWrapper>


            {/* Phone Number Popup */}
            {/* App-only Call Notice */}
            <ModalWrapper isOpen={showPhone} onClose={() => setShowPhone(false)}>
                <div className="bg-white  rounded-lg text-center max-w-sm mx-auto">
                    <h2 className="text-xl font-bold mb-3 text-gray-800 px-5 py-6"> Call Feature Unavailable</h2>
                    <p className="text-gray-600 mb-6 px-4">
                        Calling artisans is only available on the <span className="font-semibold">Labour Market mobile app</span>.
                        Please download the app to access this feature.
                    </p>
                    <div className="flex  justify-center ">
                        <button
                            className=" w-1/2 border border-gray-300 text-black font-bold px-4 py-4 "
                            onClick={() => setShowPhone(false)}
                        >
                            Close
                        </button>
                        <button
                            className="bg--600 w-1/2 border border-gray-300 text-blue-600 font-bold px-4 py-4 "
                            onClick={() => window.open('/', '_blank')} // put your app download link here
                        >
                            Get App
                        </button>
                    </div>
                </div>
            </ModalWrapper>

        </div>
    );
};

export default ArtisanProfile;
