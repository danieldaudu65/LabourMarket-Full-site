import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Ready from "../components/Ready";
import Download from "../components/Download";
import Services from "../components/Services";
import ServiceInNeedC from "../components/ServiceInNeedC";
import { CiSearch } from "react-icons/ci";
import toast from "react-hot-toast";
import { apiRequest } from "../utils/api";

const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const queryParam = params.get("query") || "";
  const stateParam = params.get("state") || "All Nigeria";

  // 🧠 Get artisans from navigation state (if available)
  const initialArtisans = location.state?.artisans || [];

  const [artisans, setArtisans] = useState(initialArtisans);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState(queryParam);
  const [selectedState, setSelectedState] = useState(stateParam);

  const nigeriaStates = [
    "All Nigeria", "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
    "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
    "FCT - Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi",
    "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
    "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
  ];

  // ✅ Handle new search from inside this page
  const handleSearch = async () => {
    const searchQuery = searchTerm.trim();
    if (!searchQuery) return toast.error("Enter a search keyword");

    setLoading(true);
    try {
      const response = await apiRequest(
        "/user_artisan/not_logged_in_search_artisans",
        "POST",
        {
          search_string: searchQuery,
          pagec: 1,
          location: selectedState === "All Nigeria" ? "" : selectedState,
        }
      );

      const data = response.data;
      if (data.status === "ok" && data.artisans?.length > 0) {
        setArtisans(data.artisans);
        navigate(
          `/search?query=${encodeURIComponent(searchQuery)}&state=${encodeURIComponent(selectedState)}`,
          { replace: true } // ✅ update URL without stacking history
        );
      } else {
        toast.error("No artisans found");
        setArtisans([]);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching artisans");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />

      <div className="p-6 lg:px-32">
        <h1 className="text-2xl font-bold lg:text-4xl mt-6">Search Results</h1>
        <p className="mt-2 text-lg">
          You searched for:{" "}
          <span className="font-semibold text-blue-600">{searchTerm}</span>
        </p>

        {/* 🔍 Search Input + Filter */}
        <div className="flex flex-col-reverse  lg:flex-row gap-3 mt-6">
          {/* Search Bar */}
          <div className="flex w-full lg:w-2/3 gap-2">
            <div className="relative flex-1">
              <CiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 text-lg" />
              <input
                type="text"
                placeholder="Search artisans..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="bg-[#0C67CD] text-white text-sm px-6 py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-60"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>

          {/* Location Dropdown */}
          <div className="relative w-1/3 lg:w-[15%]">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full border border-gray-300 rounded-lg py-3 px-4 bg-[#FFC13B] text-sm font-semibold outline-none appearance-none cursor-pointer"
            >
              {nigeriaStates.map((state, i) => (
                <option key={i} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Services */}
      <Services />

      {/* Artisans List */}
      <div className="bg-[#E9F2FF] py-10 px-6 grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          <p className="col-span-full text-center text-gray-600">Loading artisans...</p>
        ) : artisans.length === 0 ? (
          <p className="col-span-full text-center text-gray-500">
            No artisans found for "{searchTerm}"
          </p>
        ) : (
          artisans.map((artisan, index) => (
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
        )}
      </div>

      <Download />
      <Ready />
      <Footer />
    </div>
  );
};

export default SearchPage;
