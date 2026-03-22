import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { notis } from "../assets";
import { FaChevronLeft } from "react-icons/fa6";

const NotificationPopup = ({ isOpen, onClose, notifications = [] }) => {
    const popupRef = useRef(null);

    // ✅ Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (popupRef.current && !popupRef.current.contains(e.target)) {
                onClose();
            }
        };

        if (isOpen) document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, onClose]);

    // ✅ Close on window scroll
    useEffect(() => {
        const handleScroll = () => {
            if (isOpen) onClose();
        };

        if (isOpen) window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [isOpen, onClose]);

    // ✅ Animation variants
    const popupVariants = {
        hidden: { opacity: 0, y: -20 },
        visible: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -20 },
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    ref={popupRef}
                    variants={popupVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    transition={{ duration: 0.2 }}
                    className="
                        fixed md:absolute 
                        top-0 md:top-14 
                        right-0 
                        w-full md:w-80 
                        h-full md:h-auto 
                        md:max-h-80  
                        bg-white shadow-lg 
                        rounded-none md:rounded-xl 
                        p-4 
                        border 
                        z-50 
                        overflow-y-auto
                    "
                >
                    {/* Header */}
                    <div className="hidden md:flex lg:justify-between gap-5 lg:gap-0 items-center mb-2 border-b pb-2 sticky top-0 bg-white z-10">
                        <h3 className="font-semibold text-gray-700 text-sm">Notifications</h3>
                        <button
                            onClick={onClose}
                            className="text-gray-500 text-xs hover:text-red-500"
                        >
                            Close
                        </button>
                    </div>

                    <div className="md:hidden lg:justify-between flex gap-28 lg:gap-0 items-center mb-2 border-b pb-2 sticky top-0 bg-white z-10">
                        <button
                            onClick={onClose}
                            className="text-gray-500 text-lg hover:text-red-500"
                        >
                            <FaChevronLeft />
                        </button>
                        <h3 className="font-semibold text-gray-700 text-sm">Notifications</h3>
                    </div>

                    {/* Notifications */}
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10">
                            <img src={notis} alt="no notifications" className="w-40 opacity-80" />
                            <p className="text-gray-500 text-sm mt-2">No notifications yet</p>
                        </div>
                    ) : (
                        <ul className="overflow-y-auto max-h-[70vh] md:max-h-64 scrollbar-thin scrollbar-thumb-gray-300">
                            {notifications.map((note, i) => (
                                <li
                                    key={i}
                                    className="p-3 flex rounded-md text-sm relative border-b cursor-pointer transition"
                                >
                                    <div className="w-2 h-2 bg-green-600 rounded-full left-0 top-6 absolute"></div>
                                    <p className="text-gray-700 ml-2 pr-4 text-xs">{note.message}</p>
                                    <p className="text-gray-400 text-xs mt-1">
                                        {note.timestamp
                                            ? new Date(Number(note.timestamp)).toLocaleTimeString([], {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                hour12: true,
                                            })
                                            : "--:--"}
                                    </p>

                                </li>
                            ))}
                        </ul>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default NotificationPopup;
