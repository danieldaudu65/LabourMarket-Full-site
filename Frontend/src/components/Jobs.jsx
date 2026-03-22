import React, { useEffect, useState } from "react";
import Job from "./Job";
import { FaHeart } from "react-icons/fa";
import { IoLocationOutline } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import Loader from "./Loader";

const nigeriaStates = [
  "All Nigeria",
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
  "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo",
  "Ekiti", "Enugu", "FCT - Abuja", "Gombe", "Imo", "Jigawa",
  "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara",
  "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
  "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
];

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedState, setSelectedState] = useState("All Nigeria");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  const categories = ["All", "Hard skills", "Soft skills"];

  const fetchJobs = async () => {
    setLoading(true);

    // ✅ Choose endpoint based on login state
    const endpoint = user ? "/user_job/view_jobs" : "/user_job/not_logged_in_view_jobs";

    const { ok, data } = await apiRequest(endpoint, "POST", null, token);

    if (ok) {
      setJobs(data.jobs || []);
    } else {
      console.error("Error fetching jobs:", data.message);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.job_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.job_desc?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      job.service_category?.toLowerCase() === selectedCategory.toLowerCase();

    const matchesState =
      selectedState === "All Nigeria" || job.state === selectedState;

    return matchesSearch && matchesCategory && matchesState;
  });

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";
    return new Date(Number(timestamp)).toLocaleString();
  };

  return (
    <div className="p-4 lg:px-16" id="jobs">
      {loading ? (
        <Loader loading={loading} />
      ) : (
        <>
          {/* FILTER BAR */}
          <div className="flex flex-col gap-4 my-8">
            <div className="flex flex-col lg:flex-row gap-3 w-full">
              {/* SEARCH BAR */}
              <div className="flex flex-row gap-3 w-full lg:w-1/2">
                <div className="relative w-full">
                  <CiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xl" />
                  <input
                    type="text"
                    placeholder="Search for a job near you..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button className="w-fit bg-blue-600 py-3 px-6 rounded-md text-white text-sm font-medium hover:bg-blue-700 transition">
                  Search
                </button>
              </div>

              {/* FILTERS */}
              <div className="flex flex-row items-center gap-3 w-full lg:flex-1">
                <div className="relative flex-1 min-w-[150px]">
                  <IoLocationOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-black text-lg" />
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-3 text-sm bg-[#FFC13B] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {nigeriaStates.map((s, i) => (
                      <option key={i} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="flex-1 min-w-[150px] border border-gray-300 rounded-lg py-3 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map((cat, i) => (
                    <option key={i} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select> */}

                {/* FAVOURITE BUTTON (only if logged in) */}
                {user && (
                  <button
                    onClick={() => navigate("/favorites-jobs")}
                    className="flex-1 min-w-[130px] border border-gray-400 py-3 rounded-md flex items-center justify-center gap-2 text-sm text-black hover:bg-gray-100"
                  >
                    <span className="text-sm">My Favourite</span>
                    <FaHeart className="text-red-600 text-lg" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* JOB LIST */}
          <div className="grid gap-3 lg:gap-6 lg:grid-cols-2">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((x, index) => (
                <Job
                  key={index}
                  id={x._id}
                  image={x.user_img_url}
                  amount={x.max_budget}
                  date={formatTimestamp(x.timestamp)}
                  details={x.job_desc}
                  job_title={x.job_title}
                  location={x.state}
                  name={x.fullname}
                  urgent={x.is_urgent}
                  user_id={x.user_id}
                />
              ))
            ) : (
              <p className="col-span-2 text-center text-gray-500">
                No jobs match your search.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Jobs;
