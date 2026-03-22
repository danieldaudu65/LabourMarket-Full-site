import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { notification } from '../assets';
import { FaChevronRight } from 'react-icons/fa';
import { ClipLoader } from "react-spinners";
import toast from "react-hot-toast";
import { API_URL } from "../confiq";

// small helper to read once safely
const readSavedForm = () => {
  try {
    return JSON.parse(localStorage.getItem("job_form")) || {};
  } catch {
    return {};
  }
};

const Job_Form = () => {
  // read once (lazy init) so first render already has persisted values
  const saved = readSavedForm();

  const [isUrgent, setIsUrgent] = useState(() => saved.isUrgent ?? false);
  const [selectedCategory, setSelectedCategory] = useState(() => saved.selectedCategory ?? '');
  const [selectedLocation, setSelectedLocation] = useState(() => saved.selectedLocation ?? '');
  const [loading, setLoading] = useState(false);

  // form fields
  const [jobTitle, setJobTitle] = useState(() => saved.jobTitle ?? '');
  const [jobDesc, setJobDesc] = useState(() => saved.jobDesc ?? '');
  const [keyResponsibilities, setKeyResponsibilities] = useState(() => saved.keyResponsibilities ?? '');
  const [keyRequirements, setKeyRequirements] = useState(() => saved.keyRequirements ?? '');
  const [budget, setBudget] = useState(() => saved.budget ?? '');
  const [isFixedPrice, setIsFixedPrice] = useState(() => saved.isFixedPrice ?? true);
  const [minBudget, setMinBudget] = useState(saved.minBudget ?? '');
  const [maxBudget, setMaxBudget] = useState(saved.maxBudget ?? '');
  const [stateName, setStateName] = useState(saved.stateName ?? '');
  const [cityName, setCityName] = useState(saved.cityName ?? '');

  const [serviceCategory, setServiceCategory] = useState(() => localStorage.getItem("serviceCategory") || saved.serviceCategory || '');
  const [specificService, setSpecificService] = useState(() => localStorage.getItem("specificService") || saved.specificService || '');




  const navigate = useNavigate();
  const location = useLocation();

  // If you return from a picker route with location.state, merge that in
  useEffect(() => {
    if (location.state?.category) {
      setSelectedCategory(location.state.category);
    }
    if (location.state?.state && location.state?.city) {
      const fullLocation = `${location.state.state}, ${location.state.city}`;
      setSelectedLocation(fullLocation);

      // persist separately toos
      localStorage.setItem("selectedState", location.state.state);
      localStorage.setItem("selectedCity", location.state.city);
    }
  }, [location.state]);

  // persist to localStorage whenever something changes
  const didHydrate = useRef(false);
  useEffect(() => {
    // guard not strictly required, but avoids writing twice in Strict Mode on first paint
    if (!didHydrate.current) {
      didHydrate.current = true;
    }
    const formState = {
      jobTitle,
      jobDesc,
      keyResponsibilities,
      keyRequirements,
      selectedCategory,
      selectedLocation,
      budget,
      isUrgent,
      isFixedPrice
    };
    localStorage.setItem("job_form", JSON.stringify(formState));
  }, [
    jobTitle,
    jobDesc,
    keyResponsibilities,
    keyRequirements,
    selectedCategory,
    selectedLocation,
    budget,
    isUrgent,
    isFixedPrice
  ]);

  // --- Handle Job Post Submit ---
  const handleSubmit = async () => {
    const token = localStorage.getItem("token");

    const payloadState = localStorage.getItem("selectedState");
    const payloadCity = localStorage.getItem("selectedCity");
    if (!token) {
      toast.error("You must be logged in to post a job");
      return;
    }

    // parse budget
    let min_budget = 0;
    let max_budget = 0;

    if (budget === "custom") {
      // if custom, take minBudget input as min, and set max as same or null
      min_budget = parseInt(minBudget, 10) || 0;
      max_budget = min_budget; // or null if you want it open-ended
    } else if (budget.includes("-")) {
      const [min, max] = budget.split("-");
      min_budget = parseInt(min, 10);
      max_budget = parseInt(max, 10);
    } else if (budget.includes("+")) {
      min_budget = 500000;
      max_budget = null; // open-ended
    }

    const payload = {
      job_title: jobTitle,
      job_desc: jobDesc,
      key_responsibilities: keyResponsibilities,
      key_requirements: keyRequirements,
      service_category: serviceCategory,
      specific_service: specificService,
      state: payloadState,
      city: payloadCity,
      is_featured: isUrgent,
      is_fixed_price: isFixedPrice,
      min_budget: min_budget,
      max_budget: max_budget,
    };


    // validate
    if (!jobTitle || !jobDesc || !keyResponsibilities || !keyRequirements || !selectedCategory || !selectedLocation) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user_job/create_job`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          From: "user",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Job posted successfully!");
        // clear the persisted draft on success to avoid stale data
        localStorage.removeItem("job_form");
        navigate("/jobs");
      } else {
        toast.error(data.msg || "Failed to post job");
      }
    } catch (err) {
      console.error("Error posting job:", err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-4 lg:px-64'>
      <div className='flex justify-between items-center mb-8'>
        <div>
          <h2 className='font-bold lg:text-2xl lg:mt-12'>Post a Job</h2>
          <div className='flex gap-2 items-center'>
            <img src={notification} alt="" />
            <p className='lg:text-lg'>Post as Urgently Needed</p>
          </div>
        </div>

        <div className='mt-4'>
          <label className='flex items-center cursor-pointer'>
            <div className='relative'>
              <input
                type='checkbox'
                className='sr-only'
                checked={isUrgent}
                onChange={() => setIsUrgent(!isUrgent)}
              />
              <div className='w-10 h-5 bg-gray-300 rounded-full shadow-inner'></div>
              <div
                className={`dot absolute left-1 top-0.5 w-4 h-4 bg-red-700 rounded-full transition ${isUrgent ? 'translate-x-5' : ''}`}
              ></div>
            </div>
          </label>
        </div>
      </div>

      {/* Category */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1">Job Service Category</legend>
        <div onClick={() => navigate('select-category')} className='flex items-center cursor-pointer'>
          <input
            value={selectedCategory}
            readOnly
            placeholder='Please select the category this job posting belongs to'
            type="text"
            className="w-full placeholder:text-xs outline-none border-none text-gray-800"
          />
          <FaChevronRight className='text-xs' />
        </div>
      </fieldset>

      {/* Job Title */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1">Job Title</legend>
        <input
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          placeholder='Keep it short & precise eg Tiler needed'
          type="text"
          className="w-full placeholder:text-xs outline-none border-none text-gray-800"
        />
      </fieldset>

      {/* Location */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1">Location</legend>
        <div onClick={() => navigate('select-location')} className='flex items-center cursor-pointer'>
          <input
            value={selectedLocation}
            readOnly
            placeholder='Select job location'
            type="text"
            className="w-full placeholder:text-xs outline-none border-none text-gray-800"
          />
          <FaChevronRight className='text-xs' />
        </div>
      </fieldset>

      {/* Budget */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1"><span>Budget (₦)</span></legend>

        <select
          className="w-full text-gray-800 outline-none border-none bg-transparent mb-2"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        >
          <option value="" disabled>Select budget</option>
          <option value="0-10000">₦0 - ₦10,000</option>
          <option value="10000-50000">₦10,000 - ₦50,000</option>
          <option value="50000-100000">₦50,000 - ₦100,000</option>
          <option value="100000-500000">₦100,000 - ₦500,000</option>
          <option value="500000+">₦500,000+</option>
          <option value="custom">Other (enter your own)</option>
        </select>

        {budget === "custom" && (
          <input
            type="number"
            min="0"
            value={minBudget} // you can also merge minBudget/maxBudget if you want range
            onChange={(e) => setMinBudget(e.target.value)}
            placeholder="Enter your own budget"
            className="w-full placeholder:text-xs outline-none border border-gray-300 rounded p-2 text-gray-800"
          />
        )}
      </fieldset>


      {/* Fixed / Negotiable */}
      <div className='flex justify-between items-center my-2'>
        <label className='gap-1 flex items-center'>
          <input type="radio" checked={isFixedPrice} onChange={() => setIsFixedPrice(true)} />
          <span>Fixed Budget</span>
        </label>
        <label className='gap-1 flex items-center'>
          <input type="radio" checked={!isFixedPrice} onChange={() => setIsFixedPrice(false)} />
          <span>Negotiable Budget</span>
        </label>
      </div>

      {/* Description */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1"><span>Description</span></legend>
        <textarea
          rows={4}
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          placeholder='Enter job description...'
          className="w-full placeholder:text-xs outline-none border-none text-gray-800"
        />
      </fieldset>

      {/* Key Responsibilities */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1"><span>Key responsibilities</span></legend>
        <textarea
          rows={4}
          value={keyResponsibilities}
          onChange={(e) => setKeyResponsibilities(e.target.value)}
          placeholder='List each responsibility as a bullet point'
          className="w-full placeholder:text-xs outline-none border-none text-gray-800"
        />
      </fieldset>

      {/* Key Requirements */}
      <fieldset className="border border-gray-400 px-3 pt-2 pb-3 rounded mb-4">
        <legend className="text-sm text-gray-600 px-1"><span>Key requirements</span></legend>
        <textarea
          rows={4}
          value={keyRequirements}
          onChange={(e) => setKeyRequirements(e.target.value)}
          placeholder='List each requirement as a bullet point'
          className="w-full placeholder:text-xs outline-none border-none text-gray-800"
        />
      </fieldset>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className='bg-[#0C67CD] py-3 my-8 w-1/2 text-white flex items-center justify-center m-auto rounded'
      >
        {loading ? <ClipLoader size={20} color="#fff" /> : "Post Job"}
      </button>
    </div>
  );
};

export default Job_Form;
