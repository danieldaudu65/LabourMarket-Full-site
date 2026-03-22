import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown, FaTimes } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { Link as ScrollLink } from "react-scroll";

import { dp, logo, notification, notifications, profile } from '../assets';
import { CiSearch } from "react-icons/ci";
import { useLocation } from 'react-router-dom';
import ModalWrapper from './modalParent';
import Access_Restrict from './Access_Restrict';
import Logout from '../pages/settings/logout';
import NotificationPopup from './NotificationPopup';
import { apiRequest } from '../utils/api';


const navLinks = [
    { name: 'Home', link: '' },
    { name: 'Services', link: 'services' },
    { name: 'Jobs', link: 'jobs' },
    { name: 'Contact Us', link: 'contact' },
    { name: 'Sign up', link: 'signup' },
    { name: 'Log in', link: 'login' },
];
const navLinks_destop = [
    { name: 'Home', link: '' },
    { name: 'Services', link: 'services' },
    { name: 'Jobs', link: 'jobs' },
    { name: 'Contact Us', link: 'contact' },

];

const navLinks_signed = [
    { name: 'Home', link: '' },
    { name: 'Services', link: 'services' },
    { name: 'Jobs', link: 'jobs' },
    { name: 'Messages', link: 'message' },
    { name: 'My Profile', link: 'profile' },
    { name: 'Contact Us', link: 'contact' },
    // { name: 'Log out', link: 'logout' },
];




const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isSignedIn, setIsSignedIn] = useState(false);
    const [user, setUser] = useState()
    const location = useLocation();

    const [showNotifications, setShowNotifications] = useState(false);
    const [userNotifications, setUserNotifications] = useState([]);


    const [logoutModal, setLogoutModal] = useState(false);

    const [dropdownOpen, setDropdownOpen] = useState(false);

    const [modal, setModal] = useState(false)
    const navigate = useNavigate()
    const currentPath = location.pathname.split('/')[1];
    const userData = localStorage.getItem('user')
    // const storedUser = localStorage.getItem('user');
    const [userSub, setUserSub] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUserSub(parsedUser?.is_subscribed || false);
        }
    }, [location]);
    useEffect(() => {
        const handleScroll = () => {
            if (isOpen) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            window.addEventListener("scroll", handleScroll);
        }

        // Cleanup when menu closes or component unmounts
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, [isOpen]);


    useEffect(() => {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        setIsSignedIn(!!token);

        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
            } catch (err) {
                console.error("Invalid JSON in localStorage:", storedUser, err);
                localStorage.removeItem("user");
                setUser(null);
            }
        } else {
            setUser(null);
        }
    }, [location]);

    const handleNavClick = (link) => {
        if (link === "message") {
            // const userSubStr = localStorage.getItem("user_sub"); // could be null or a JSON string
            // const userSub = userSubStr ? JSON.parse(userSubStr) : null; // parse if exists

            // if (!userSub) {
            //     // No subscription
            //     setModal(true);
            //     return;
            // }

            // If userSub exists (object), navigate
            navigate("/message");
            return;
        }


        // existing profile or other link handling
        if (link === "profile") {
            if (user) {
                if (user?.role === "user") navigate("/user/profile");
                else if (user?.role === "artisan") navigate("/artisan/profile");
                else navigate("/profile");
            } else {
                navigate("/profile");
            }
        } else {
            navigate(`/${link}`);
        }
    };


    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) return;

                const { ok, data } = await apiRequest(
                    "/user_notification/view_notifications",
                    "POST",
                    null,
                    token
                );

                console.log("Notifications Response:", data);

                if (ok && data?.status === "ok" && Array.isArray(data.notifications)) {
                    setUserNotifications(data.notifications);
                } else {
                    setUserNotifications([]);
                }
            } catch (error) {
                console.error("Error fetching notifications:", error);
            }
        };

        if (isSignedIn) fetchNotifications();
    }, [isSignedIn]);


    const linkVariants = {
        hidden: { opacity: 0, x: -30 },
        visible: (i) => ({
            opacity: 1,
            x: 0,
            transition: { delay: i * 0.1 }
        })
    };

    const getActiveLinkName = () => {
        if (currentPath === '') return 'Home';
        const found = [...navLinks, ...navLinks_signed].find(link => link.link === currentPath);
        return found ? found.name : '';
    };

    const [activeLink, setActiveLink] = useState(getActiveLinkName());
    useEffect(() => {
        const updatedPath = location.pathname.split('/')[1];
        if (updatedPath === '') {
            setActiveLink('Home');
        } else {
            const found = [...navLinks, ...navLinks_signed].find(link => link.link === updatedPath);
            setActiveLink(found ? found.name : '');
        }

        // check login token and user
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        setIsSignedIn(!!token);

        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
            } catch (err) {
                console.error("Invalid user in localStorage", err);
                setUser(null);
            }
        } else {
            setUser(null);
        }
    }, [location]);


    return (
        <nav className="w-full border-b z-50 border-gray-300 px-6 py-4 lg:px-40 bg-transparent text-white flex items-center justify-between relative">
            <img src={logo} alt="Logo" className="lg:w-42 w-30" />

            {/* Desktop Nav */}
            <ul className="hidden md:flex jub gap-8 font-medium relative">
                {navLinks_destop.map((link, i) => (
                    <li key={i} className="relative">
                        <Link
                            to={`/${link.link}`}
                            onClick={() => setActiveLink(link.name)}
                            className={`mx-4 transition relative py-2 ${activeLink === link.name
                                ? "text-[#0C67CD] font-semibold"
                                : "text-black"
                                }`}
                        >
                            {link.name}

                            {activeLink === link.name && (
                                <motion.div
                                    layoutId="underline"
                                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    className="absolute bottom-0 left-0 w-full h-[2px] bg-[#0C67CD] rounded"
                                />
                            )}
                        </Link>
                    </li>
                ))}
            </ul>


            <div className='flex gap-4 items-center'>

                {
                    !isSignedIn && <ul className="hidden md:flex gap-8 text- mr-6 font-medium relative">
                        {[
                            { name: 'Sign up', link: 'signup' },
                            { name: 'Log in', link: 'login' },
                        ].map((link, i) => (
                            <li key={i} className="relative">
                                <Link
                                    to={`/${link.link}`}
                                    onClick={() => setActiveLink(link.name)}
                                    className="hover:text-[#0C67CD] text-black transition relative py-2"
                                >
                                    {link.name}
                                    {activeLink === link.name && (
                                        <motion.div
                                            layoutId="underline"
                                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                            className="absolute bottom-0 left-0 w-full h-[2px] bg-[#0C67CD] rounded"
                                        />
                                    )}
                                </Link>
                            </li>
                        ))}

                    </ul>
                }



                {!isSignedIn && <button className='text-white md:hidden font-semibold rounded-sm bg-[#0C67CD] p-1.5 px-3 text-[10px]'>Get the App</button>}
                <button className="hidden md:flex font-semibold rounded-sm bg-[#0C67CD] p-1.5 text-gray-300 px-6">
                    <ScrollLink
                        to="download"
                        smooth={true}
                        duration={600}
                        offset={-70}
                    >
                        Download the App
                    </ScrollLink>
                </button>        {
                    isSignedIn && (
                        <div className='flex items-center gap-1'>

                            <div
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="hidden cursor-pointer lg:flex items-center relative">
                                <img src={user?.img_url || dp} className="w-10 h-10 rounded-full" alt="" />
                                <h3 className="text-black ml-3 font-semibold">{user?.fullname}</h3>
                                <FaChevronDown
                                    className="text-black ml-2 cursor-pointer"

                                />


                                {dropdownOpen && (
                                    <div className="absolute top-12 left-0 bg-white shadow-lg rounded-lg w-82 py-2 z-50">
                                        <button
                                            onClick={() => handleNavClick("profile")}
                                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                        >
                                            My Profile
                                        </button>

                                        <button
                                            onClick={() => handleNavClick("message")}
                                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                        >
                                            Messages
                                        </button>
                                        <button
                                            onClick={() => setLogoutModal(true)}
                                            className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                        >
                                            Log out
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div className="relative">
                                <img
                                    src={notifications}
                                    className="ml-4 cursor-pointer hidden md:flex"
                                    alt="notifications"
                                    onClick={() => setShowNotifications(!showNotifications)}
                                />

                                <NotificationPopup
                                    isOpen={showNotifications}
                                    onClose={() => setShowNotifications(false)}
                                    notifications={userNotifications}
                                />
                            </div>
                        </div>

                    )}

                {
                    isSignedIn ? (

                        <div className='md:hidden items-center flex'>

                            <img
                                className=" md:hidden h-7 w-7 rounded-full object-cover"
                                src={user?.img_url || dp}
                                alt="profile"
                            />
                            <div className="relative">
                                <img
                                    src={notifications}
                                    className="ml-4 cursor-pointer w-7  md:hidden h-7"
                                    alt="notifications"
                                    onClick={() => setShowNotifications(!showNotifications)}
                                />

                                <NotificationPopup
                                    isOpen={showNotifications}
                                    onClose={() => setShowNotifications(false)}
                                    notifications={userNotifications}
                                />
                            </div>

                        </div>
                    ) : (
                        <img
                            onClick={() => navigate('')}
                            className="w-8 md:hidden"
                            src={profile}
                            alt="default"
                        />
                    )
                }


                {/* Hamburger menu */}
                <div className="md:hidden z-50 relative">

                    <button
                        className="flex flex-col gap-[6px] cursor-pointer"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label="Toggle menu"
                    >
                        <span className="w-6 h-[3px] rounded bg-black block" />
                        <span className="w-4 h-[3px] rounded bg-black block" />
                        <span className="w-6 h-[3px] rounded bg-black block" />
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ y: -200, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -200, opacity: 0 }}
                        className="fixed top-15 shadow right-0 w-[70%] h-full bg-white text-black px-6 py-6 z-40 overflow-auto"
                    >
                        {/* Search and Close */}
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex gap-2 items-center border border-gray-300 rounded-full px-4 py-2 w-full">
                                <CiSearch className='text-black text-lg' />
                                <input
                                    type="search"
                                    placeholder="Search Site"
                                    className="w-full text-sm outline-none"
                                />
                            </div>
                            <motion.button
                                initial={{ x: 50, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: 50, opacity: 0 }}
                                onClick={() => setIsOpen(false)}
                                className="ml-4 text-xl bg-black cursor-pointer rounded-full p-1 text-gray-800"
                            >
                                <FaTimes className='text-white' />
                            </motion.button>
                        </div>

                        {/* Animated Links */}
                        <motion.ul
                            initial="hidden"
                            animate="visible"
                            exit="hidden"
                            className="flex flex-col gap-5 mt-4"
                        >
                            {
                                isSignedIn
                                    ? navLinks_signed.map((link, i) => (
                                        <motion.li
                                            key={i}
                                            custom={i}
                                            variants={linkVariants}
                                            className="text-lg border-b-2 pb-2 border-gray-200"
                                        >
                                            <button
                                                onClick={() => handleNavClick(link.link)}
                                                className={`${(link.name === "Log in" || link.name === "Sign up") ? "text-[#0C67CD] font-bold" : ""
                                                    } block ml-5 w-full text-left hover:text-blue-600 text-[14px] transition`}
                                            >
                                                {link.name}
                                            </button>
                                        </motion.li>
                                    ))
                                    : navLinks.map((link, i) => (
                                        <motion.li
                                            key={i}
                                            custom={i}
                                            variants={linkVariants}
                                            className="text-lg border-b-2 pb-2 border-gray-200"
                                        >
                                            <Link
                                                to={`/${link.link}`}
                                                onClick={() => setIsOpen(false)}
                                                className={`${(link.name === "Log in" || link.name === "Sign up") ? "text-[#0C67CD] font-bold" : ""} block ml-5 w-full hover:text-blue-600 text-[14px] transition`}
                                            >
                                                {link.name}
                                            </Link>
                                        </motion.li>
                                    ))
                            }

                        </motion.ul>
                    </motion.div>
                )}
            </AnimatePresence>

            {logoutModal && (
                <ModalWrapper isOpen onClose={() => setLogoutModal(false)}>
                    <Logout onClose={() => setLogoutModal(false)} />
                </ModalWrapper>
            )}


            {/* Subscription Modal */}
            <ModalWrapper isOpen={modal} onClose={() => setModal(false)}>
                <Access_Restrict
                    onClose={() => setModal(false)}
                    onNext={() => navigate('/artisan/subscription')}
                />
            </ModalWrapper>
        </nav>
    );
};

export default Navbar;
