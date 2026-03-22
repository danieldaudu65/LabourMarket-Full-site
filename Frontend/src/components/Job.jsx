import React, { useState, useEffect } from 'react';
import { call, chat, defaultimage } from '../assets';
import { CiLocationOn } from 'react-icons/ci';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import toast from 'react-hot-toast';
import ModalWrapper from './modalParent';
import Access_Restrict from './Access_Restrict';
import { formatNaira } from '../utils/formatCurrency';
import { IoTrashBin } from 'react-icons/io5';
import Chat from './Chat';
import Call from './Call';

const fallbackImage = defaultimage;

const Job = ({
  name,
  user_id,
  id,
  image,
  job_title,
  details,
  amount,
  type,
  time,
  location,
  date,
  urgent,
  mode,
  onDeleteSuccess
}) => {
  const navigate = useNavigate();
  const [favourited, setFavourited] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalPlan, setModalPlan] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [userSub, setUserSub] = useState(null);
  const [showPhone, setShowPhone] = useState(false);

  const token = localStorage.getItem("token");

  const ensureLoggedIn = () => {
    if (!token) {
      toast.error("Please log in to continue.");
      navigate("/login");
      return false;
    }
    return true;
  };

  useEffect(() => {
    const storedSub = JSON.parse(localStorage.getItem("user_sub"));
    setUserSub(storedSub || null);
  }, []);

  useEffect(() => {
    const checkFavourite = async () => {
      if (!ensureLoggedIn()) return;
      try {
        const { ok, data } = await apiRequest(
          "/user_job/view_favourite_jobs",
          "POST",
          null,
          token
        );
        if (ok && data.jobs) {
          const isFav = data.jobs.some(job => job._id === id);
          setFavourited(isFav);
        }
      } catch (err) {
        console.error("Error checking favourite:", err);
      }
    };
    if (id && token) checkFavourite();
  }, [id]);

  const handleDelete = async () => {
    if (!ensureLoggedIn()) return;
    setLoading(true);
    try {
      const { ok, data } = await apiRequest(
        "/user_job/delete_job",
        "POST",
        { job_id: id },
        token
      );
      if (ok && data.status === "ok") {
        toast.success("Job deleted successfully");
        if (onDeleteSuccess) onDeleteSuccess(id);
      } else {
        toast.error(data?.msg || "Failed to delete job");
      }
    } catch (err) {
      console.error("Delete job error:", err);
      toast.error("Error deleting job");
    }
    setLoading(false);
    setConfirmDelete(false);
  };

  const handleJobChat = async () => {
    try {
      if (!ensureLoggedIn()) return;
      const storedUser_sub = JSON.parse(localStorage.getItem("user_sub"));
      setUserSub(storedUser_sub);
      const token = localStorage.getItem("token");

      const { ok, data } = await apiRequest(
        "/user_chat/check_convers",
        "POST",
        {
          conv_type: "job",
          event_id: id,
          job_title: job_title,
          job_budget: amount,
          receiver_id: user_id,
          receiver_name: name,
          receiver_img: image || "",
          sub_id: storedUser_sub?._id,
        },
        token
      );

      if (ok && data.status === "ok") {
        navigate(`/message/${data.conversation_id}?job=${id}`, {
          state: {
            receiver_id: user_id,
            receiver_img: image,
            receiver_name: name,
            free_msg_count: data.free_msg_count || 0,
            conv_type: "job"
          },
        });
      } else if (data.msg === "no active subscription found") {
        setModalPlan(true);
      } else {
        toast.error(data.msg || "Could not start chat");
      }
    } catch (err) {
      console.error("❌ Error starting job chat:", err);
      toast.error("Error starting conversation");
    }
  };

  // ❤️ Toggle favourite
  const toggleFavourite = async () => {
    if (loading) return;
    if (!ensureLoggedIn()) return;

    setLoading(true);
    try {
      const { ok, data } = await apiRequest(
        "/user_job/favourite_job",
        "POST",
        { job_id: id },
        token
      );

      if (ok) {
        const isFav = data?.user?.favourite_jobs?.includes(id) || false;
        setFavourited(isFav);
        toast.success(isFav ? "Added to favourites" : "Removed from favourites");
      } else {
        toast.error(data?.msg || "Something went wrong");
      }
    } catch (err) {
      console.error("Toggle favourite error:", err);
    }

    setLoading(false);
  };

  // 📞 Handle Call Click Logic
  const handleJobCall = () => {
    if (!ensureLoggedIn()) return;

    // if user has active subscription → show "Go to app" modal
    if (userSub && userSub.is_active) {
      setShowPhone(true);
    } else {
      // else show upgrade modal
      setModalPlan(true);
    }
  };

  return (
    <div className='border relative cursor-pointer rounded-md p-3 lg:p-8 lg:px-8 border-gray-200'>
      <div className='flex gap-3'>
        <img
          className='w-12 h-12 lg:w-24 rounded-full lg:h-24'
          src={image || fallbackImage}
          alt={name || "Job user"}
        />
        <div className='text-[12px] lg:text-xl'>
          <p className='font-semibold'>{name}</p>
          <p className='text-[#0C67CD] lg:text-2xl font-bold'>{job_title}</p>
          <p className='lg:text-lg'>
            Budget: {formatNaira(amount)} (Fixed)
          </p>
        </div>
      </div>

      <p
        onClick={() => {
          if (!ensureLoggedIn()) return;
          navigate('/jobs/single-job', { state: { id } });
        }}
        className='text-[12px] lg:text-sm line-clamp-5 mt-2'
      >
        {details}
      </p>

      <div className='flex item lg:mt-6 flex-col lg:flex-row justify-between lg:text-sm text-[10px] mt-4'>
        <div className='flex gap-4 mb-3'>
          <div className='flex items-center'>
            <CiLocationOn />
            <p>{location}</p>
          </div>
          <p>{date}</p>
          <p>{time}</p>
        </div>

        {/* ✅ Call & Chat Buttons */}
        <div className='flex w-fit gap-3'>
          <div onClick={handleJobCall} className='cursor-pointer'>
            <Call />
          </div>

          <div onClick={handleJobChat} className='cursor-pointer'>
            <Chat />
          </div>
        </div>
      </div>

      {/* ❤️ Favourite / Delete */}
      <div
        onClick={mode === "profile" ? () => setConfirmDelete(true) : toggleFavourite}
        className='p-1.5 top-1 right-1 lg:top-3 lg:right-3 absolute bg-gray-100 rounded-full cursor-pointer'
      >
        {mode === "profile" ? (
          <IoTrashBin className='text-red-600 lg:text-2xl text-sm' />
        ) : favourited ? (
          <FaHeart className='text-red-600 lg:text-2xl text-sm' />
        ) : (
          <FaRegHeart className='text-gray-500 lg:text-2xl text-sm' />
        )}
      </div>

      {/* 🔒 Access Restrict Modal */}
      <ModalWrapper isOpen={modalPlan} onClose={() => setModalPlan(false)}>
        <Access_Restrict
          onClose={() => setModalPlan(false)}
          onNext={() => navigate('/artisan/subsciption')}
        />
      </ModalWrapper>

      {/* 🗑️ Confirm Delete Modal */}
      <ModalWrapper isOpen={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <div className='p-6 bg-white rounded-lg text-center'>
          <h3 className='text-lg font-semibold mb-4'>Delete Job</h3>
          <p className='text-gray-600 mb-6'>
            Are you sure you want to delete this job? This action cannot be undone.
          </p>
          <div className='flex justify-center gap-4'>
            <button
              onClick={() => setConfirmDelete(false)}
              className='px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300'
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className='px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50'
            >
              {loading ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </ModalWrapper>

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

export default Job;