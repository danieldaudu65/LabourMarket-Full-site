import React, { useEffect, useState } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import Download from "../components/Download";
import Ready from "../components/Ready";
import Services from "../components/Services";
import { CiSearch } from "react-icons/ci";
import { FaChevronDown } from "react-icons/fa";
import { useLocation } from "react-router-dom";
import ServiceInNeedC from "../components/ServiceInNeedC";
import { apiRequest } from "../utils/api";
import toast from "react-hot-toast";

const EachCategory = () => {
  const location = useLocation();
  const [allArtisans, setAllArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("All Nigeria");

  const nigeriaStates = [
    "All Nigeria", "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
    "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
    "FCT - Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
    "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo",
    "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
  ];

  // ✅ Parse query and state from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get("query") || "";
    const state = params.get("state") || "All Nigeria";

    setSearchTerm(query);
    setSelectedState(state);

    if (query) {
      fetchArtisans(query, state);
    } else {
      setLoading(false);
    }
  }, [location.search]);

  // ✅ Fetch artisans from backend
  const fetchArtisans = async (query, state) => {
    try {
      setLoading(true);
      const res = await apiRequest(
        "/user_artisan/not_logged_in_search_artisans",
        "POST",
        {
          search_string: query.trim(),
          pagec: 1,
          location: state === "All Nigeria" ? "" : state,
        }
      );

      const data = res.data;
      if (data.status === "ok" && Array.isArray(data.artisans)) {
        setAllArtisans(data.artisans);
      } else {
        setAllArtisans([]);
        toast.error("No artisans found");
      }
    } catch (err) {
      console.error("Error fetching artisans:", err);
      toast.error("Error fetching artisans");
      setAllArtisans([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle manual search (button click)
  const handleSearch = () => {
    if (!searchTerm.trim()) return toast.error("Enter a search term");
    fetchArtisans(searchTerm, selectedState);
  };

  return (
    <div>
      <Navbar />
      <div>
        <h1 className="text-3xl p-4 lg:px-32 lg:mt-12 font-semibold my-3 capitalize">
          Search results for "{searchTerm}"
        </h1>

        {/* 🔍 Search + Location Filter */}
        <div className="px-4 lg:px-32 my-8">
          <div className="flex flex-col lg:flex-row gap-3 w-full">
            {/* Search Input */}
            <div className="flex w-full lg:w-2/3 gap-2">
              <div className="relative flex-1">
                <CiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 text-lg" />
                <input
                  type="text"
                  placeholder="Search for an artisan near you"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="bg-[#0C67CD] text-white text-sm px-6 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50"
              >
                {loading ? "Searching..." : "Search"}
              </button>
            </div>

            {/* Location Dropdown */}
            <div className="relative flex items-center justify-between bg-[#FFC13B] border border-gray-300 rounded-lg px-4 py-3 w-full lg:w-[10%] cursor-pointer">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full bg-transparent text-sm font-semibold outline-none appearance-none cursor-pointer"
              >
                {nigeriaStates.map((state, i) => (
                  <option key={i} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              <FaChevronDown className="absolute right-4 text-[12px]" />
            </div>
          </div>
        </div>

        {/* 🧱 Artisans Grid */}
        <div className="bg-[#E9F2FF]">
          <Services />
          <div className="grid mb-6 p-4 grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? (
              <p className="col-span-full text-center text-gray-600">
                Loading artisans...
              </p>
            ) : allArtisans.length > 0 ? (
              allArtisans.map((artisan, index) => (
                <ServiceInNeedC
                  key={index}
                  _id={artisan._id}
                  amount={artisan.min_service_charge || 0}
                  image={artisan.img_url}
                  like={artisan.total_reviews || 0}
                  name={artisan.fullname}
                  star={artisan.rating || 0}
                  text={artisan.short_desc}
                />
              ))
            ) : (
              <p className="col-span-full my-10 text-center text-gray-500">
                No artisans found for "{searchTerm}"
              </p>
            )}
          </div>
        </div>
      </div>

      <Download />
      <Ready />
      <Footer />
    </div>
  );
};

export default EachCategory;
