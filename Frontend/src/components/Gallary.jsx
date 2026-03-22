import React, { useRef, useState, useEffect } from "react";
import { FaPlus } from "react-icons/fa";
import { IoTrashBin } from "react-icons/io5";
import { apiRequest } from "../utils/api";
import ModalWrapper from "./modalParent";
import toast from "react-hot-toast";
import { noVideoAdded } from "../assets";

const Gallary = ({
    galary,
    setGalary,
    formData,
    handleChange,
    token,
    pendingImages,
    setPendingImages,
    user,
}) => {
    const fileInputRef = useRef(null);
    const videoInputRef = useRef(null);

    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [isElite, setIsElite] = useState(false);
    const [activeTab, setActiveTab] = useState("images");
    const [videos, setVideos] = useState([]);
    const [pendingVideos, setPendingVideos] = useState([]);

    useEffect(() => {
        const userSub = JSON.parse(localStorage.getItem("user_sub"));
        const plan = userSub?.plan?.toLowerCase();
        setIsElite(plan === "elite");

        // Load user's existing videos (if any)
        if (user?.gallery_video_urls) {
            setVideos(user.gallery_video_urls);
        }
    }, [user]);

    // 🖼 Add new image
    const handleAddImage = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const previewUrls = files.map((file) => URL.createObjectURL(file));
        setPendingImages((prev) => [...prev, ...files]);
        setGalary((prev) => [...prev, ...previewUrls]);
    };

    // 🎥 Add new video (Elite only)
    const handleAddVideo = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const previewUrls = files.map((file) => URL.createObjectURL(file));
        setPendingVideos((prev) => [...prev, ...files]);
        setVideos((prev) => [...prev, ...previewUrls]);
    };

    const confirmDelete = (index, fileUrl) => {
        setSelectedFile(fileUrl);
        setSelectedIndex(index);
        setShowConfirm(true);
    };

    const handleDeleteConfirmed = async () => {
        const url = selectedFile;
        const index = selectedIndex;
        setShowConfirm(false);
        if (!url) return;

        const isVideo = activeTab === "videos";

        // handle blob (local preview)
        if (url.startsWith("blob:")) {
            if (isVideo) {
                setPendingVideos((prev) => prev.filter((_, i) => i !== index));
                setVideos((prev) => prev.filter((_, i) => i !== index));
            } else {
                setPendingImages((prev) => prev.filter((_, i) => i !== index));
                setGalary((prev) => prev.filter((_, i) => i !== index));
            }
            toast.success("Removed from preview");
            return;
        }

        const extractedId = url.split("/").pop()?.split(".")[0]?.trim();
        const idField = isVideo ? "gallery_video_ids" : "gallery_img_ids";
        const urlField = isVideo ? "gallery_video_urls" : "gallery_img_urls";

        const file_id = user?.[idField]?.find((id) => id.endsWith(extractedId));
        if (!file_id) {
            toast.error("File ID not found for this media");
            return;
        }

        try {
            const { ok } = await apiRequest(
                "/user_profile/delete_gallery_img",
                "POST",
                { img_url: url, img_id: file_id },
                token
            );

            if (ok) {
                if (isVideo) {
                    setVideos((prev) => prev.filter((_, i) => i !== index));
                } else {
                    setGalary((prev) => prev.filter((_, i) => i !== index));
                }

                const storedUser = JSON.parse(localStorage.getItem("user"));
                if (storedUser) {
                    storedUser[urlField] = storedUser[urlField]?.filter(
                        (fUrl) => fUrl !== url
                    );
                    storedUser[idField] = storedUser[idField]?.filter(
                        (id) => id !== file_id
                    );
                    localStorage.setItem("user", JSON.stringify(storedUser));
                }

                toast.success("Deleted successfully");
            } else toast.error("Failed to delete");
        } catch (err) {
            console.error(err);
            toast.error("Error deleting file");
        }
    };

    return (
        <div>
            <hr className="text-gray-300 my-4" />

            <div className="flex mb-4 justify-between items-center">
                <div className={` ${isElite ? 'flex gap-2 items-center' : ''}`}>

                    <h4 className="font-bold text-[14px]">
                        {activeTab === "videos" ? "Media" : "Gallery"}
                    </h4>
                    {
                        isElite && <div
                            className="bg-gray-600 rounded-full p-1 text-white text-[10px] cursor-pointer"
                            onClick={() =>
                                activeTab === "videos"
                                    ? videoInputRef.current.click()
                                    : fileInputRef.current.click()
                            }
                        >
                            <FaPlus />
                        </div>
                    }

                </div>
                {isElite && (
                    <div className="flex bg-gray-100 rounded-md px-2 py-1 text-sm">
                        <button
                            className={`px-4 py-1 border border-blue-600 rounded-l transition-all duration-200 ${activeTab === "images"
                                ? "bg-[#0C67CD] text-white"
                                : "text-gray-600"
                                }`}
                            onClick={() => setActiveTab("images")}
                        >
                            Photo
                        </button>
                        <button
                            className={`px-4 py-1 border border-blue-600 rounded-r transition-all duration-200 ${activeTab === "videos"
                                ? "bg-[#0C67CD] text-white"
                                : "text-gray-600"
                                }`}
                            onClick={() => setActiveTab("videos")}
                        >
                            Video
                        </button>
                    </div>
                )}

                {
                    !isElite && <div
                        className="bg-gray-600 rounded-full p-1 text-white text-[10px] cursor-pointer"
                        onClick={() =>
                            activeTab === "videos"
                                ? videoInputRef.current.click()
                                : fileInputRef.current.click()
                        }
                    >
                        <FaPlus />
                    </div>
                }

                <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleAddImage}
                />
                {isElite && (
                    <input
                        type="file"
                        ref={videoInputRef}
                        accept="video/*"
                        multiple
                        className="hidden"
                        onChange={handleAddVideo}
                    />
                )}
            </div>


            {activeTab === "videos" && videos.length === 0 && (
                <div
                    className="flex flex-col items-center justify-center cursor-pointer my-4"
                    onClick={() => videoInputRef.current?.click()}
                >
                    <img
                        src={noVideoAdded}
                        alt="No videos added"
                        className="w-40 opacity-70 hover:opacity-100 transition"
                    />
                    <p className="text-gray-500 text-sm mt-2">Click to add your first video</p>
                </div>
            )}
            {/* Portfolio Link */}
            <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-8">
                <legend className="text-sm text-gray-600 px-1">
                    Portfolio link (optional)
                </legend>
                <input
                    type="text"
                    name="portfolio_link"
                    value={formData.portfolio_link}
                    onChange={handleChange}
                    className="w-full outline-none border-none text-gray-800"
                />
            </fieldset>

            {/* Files Display */}
            <div className="flex gap-2 mb-4 flex-wrap">
                {(activeTab === "videos" ? videos : galary).map((item, index) => (
                    <div className="relative w-24 h-24" key={index}>
                        {activeTab === "videos" ? (
                            <video
                                src={item}
                                controls
                                className="rounded w-full h-full object-cover"
                            />
                        ) : (
                            <img
                                src={item}
                                alt={`gallery-${index}`}
                                className="rounded w-full h-full object-cover"
                            />
                        )}

                        <div
                            className="bg-gray-500 p-1 rounded-full absolute right-2 top-2 cursor-pointer"
                            onClick={() => confirmDelete(index, item)}
                        >
                            <IoTrashBin className="text-red-500" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Confirm Delete Modal */}
            <ModalWrapper isOpen={showConfirm} onClose={() => setShowConfirm(false)}>
                <div className="bg-white rounded-lg text-center">
                    <h3 className="text-lg font-semibold pt-8 mb-2">Delete File</h3>
                    <p className="text-gray-600 px-12 mb-4">
                        Are you sure you want to delete this {activeTab === "videos" ? "video" : "image"}?
                    </p>
                    <div className="flex justify-between mt-4">
                        <button
                            className="border w-full border-gray-300 text-black py-2 rounded"
                            onClick={handleDeleteConfirmed}
                        >
                            Yes
                        </button>
                        <button
                            className="border w-full border-gray-300 text-blue-600 py-2 rounded"
                            onClick={() => setShowConfirm(false)}
                        >
                            No
                        </button>
                    </div>
                </div>
            </ModalWrapper>
        </div>
    );
};

export default Gallary;
