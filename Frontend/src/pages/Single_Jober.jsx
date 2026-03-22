import React, { useEffect, useState } from "react";
import Pagination from "../components/Pagination";
import Footer from "../components/Footer";
import Job from "../components/Job";
import { available_jobs } from "../data";
import Navbar from "../components/Navbar";
import { CiLocationOn } from "react-icons/ci";
import { clock, jobcall, jobchat, jobpfp, money, verified } from "../assets";
import ModalWrapper from "../components/modalParent";
import Access_Restrict from "../components/Access_Restrict";
import No_Profile from "../components/No_Artisan_Profile";
import { useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import Loader from "../components/Loader";
import Call from "../components/Call";
import Chat from "../components/Chat";


const Single_Jober = () => {
    const [modal, setModal] = useState(0);
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(false);
    const [similarJobs, setSimilarJobs] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const jobsPerPage = 6;
    const [artisan, setArtisan] = useState(null);

    const location = useLocation();
    const navigate = useNavigate()
    const { id } = location.state || {};

    // Get current jobs
    const indexOfLastJob = currentPage * jobsPerPage;
    const indexOfFirstJob = indexOfLastJob - jobsPerPage;
    const currentJobs = similarJobs.slice(indexOfFirstJob, indexOfLastJob);


    const formatCurrency = (value, isMobile) => {
        if (!value) return "0";
        return isMobile
            ? (value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value)
            : value.toLocaleString();
    };

    // fetch artisan details
    const fetchArtisan = async (artisan_id) => {
        try {
            const token = localStorage.getItem("token");
            const { ok, data } = await apiRequest(
                "/user_artisan/view_artisan",
                "POST",
                { artisan_id },
                token
            );

            if (ok) {
                setArtisan(data.artisan);
            } else {
                console.error("Error fetching artisan:", data.message);
            }
        } catch (error) {
            console.error("Fetch artisan error:", error);
        }
    };

    useEffect(() => {
        if (job?.artisan_id) {
            fetchArtisan(job.artisan_id);
        }
    }, [job]);
    const token = localStorage.getItem("token");

    const fetchAllJobs = async () => {
        const { ok, data } = await apiRequest(
            "/user_job/view_jobs",
            "POST",
            null,
            token
        );

        if (ok) {
            console.log(data)
            setSimilarJobs(data.jobs || []); // 👈 assuming API returns { jobs: [...] }
        } else {
            console.error("Error fetching jobs:", data.message);
        }
    };
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768); // md breakpoint
        handleResize(); // run on mount
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);




    const formatTimestamp = (timestamp) => {
        if (!timestamp) return "";
        const date = new Date(Number(timestamp)); // make sure it’s a number
        return date.toLocaleString(); // or toLocaleDateString()
    };


    // fetch single job
    const fetchJob = async () => {
        if (!id) return;
        setLoading(true);
        const { ok, data } = await apiRequest(
            "/user_job/view_single_job",
            "POST",
            { job_id: id },
            token
        );

        if (ok) {
            console.log(data)
            setJob(data.job);
        } else {
            console.error("Error fetching job:", data.message);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchJob();
        fetchAllJobs();
    }, [id]);




    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader loading={loading} />
            </div>
        );
    }

    if (!job) {
        return (
            <div className="flex justify-center items-center h-screen">
                <p>No job found</p>
            </div>
        );
    }

    return (
        <div>
            <Navbar />

            {/* Job Header */}
            <div className="bg-[#0C67CD] lg:px-42 flex justify-between p-4">
                <div>
                    <p className="text-[#FFC500] mt-3">
                        {job.category} <br /> {job.sub_category}
                    </p>
                    <p className="text-xl lg:text-2xl text-white mt-2 font-semibold">{job.job_title}</p>

                    <div className="flex my-4 gap-4">

                        <Call bgColor="white" textColor="#0C67CD" />
                        <Chat bgColor="white" textColor="#0C67CD" />   </div>
                </div>
                <div>
                    <img
                        src={job.user_img_url || jobpfp}
                        className="w-24 lg:w-32 mb-3 h-24 lg:h-32 rounded-full object-cover mt-5"
                        alt=""
                    />
                    <p className="text-white text-sm lg:text-xl font-semibold">{job.fullname}</p>

                    {artisan?.is_verified && (
                        <img className="mt-1 w-24 lg:w-32" src={verified} alt="Verified" />
                    )}
                </div>
            </div>

            {/* Job Details */}
            <div className="p-4">
                {job.is_featured && (
                    <div className="bg-[#FFDFDF] flex items-center p-1 px-3 text-[#E82D2D] w-fit">
                        URGENT
                    </div>
                )}

                <div className="p-2 lg:px-2 flex py-3 lg:mx-42 border lg:w-fit border-gray-200 mt-3 justify-between lg:gap-6 text-xs shadow-lg">
                    <div className="flex items-center gap-1 ">
                        <p className="lg:text-lg text-xs font-light hidden lg:font-bold">Job Details:</p>
                        <img src={clock} className="w-4 text-xs lg:text-[16px]" alt="" />
                        <p className="text-xs lg:text-[16px]">{new Date(job.timestamp).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-1">
                        <CiLocationOn className="text-red-500 lg:text-xl text-xl" />
                        <p className="text-xs lg:text-[16px]">{job.state}</p>
                    </div>
                    <div className="flex items-center gap-1">
                        <img src={money} className="w-4 -mt-1" alt="" />
                        <p className="text-xs lg:text-[16px">
                            ₦ {formatCurrency(job.min_budget, isMobile)} - ₦ {formatCurrency(job.max_budget, isMobile)}
                        </p>
                    </div>
                </div>

                {/* Job Description */}
                <div className="lg:px-42 lg:py-8">
                    <p className="font-bold lg:text-2xl mt-6 mb-2">Description</p>
                    <p className="text-sm lg:text-lg">{job.job_desc}</p>
                </div>

                <div className="mt-6 lg:px-42">
                    <h2 className="text-xl lg:text-2xl font-semibold">Responsibilities:</h2>
                    <ul className="list-disc list-inside">
                        {job.key_responsibilities
                            .split("\n")
                            .filter(line => line.trim() !== "")
                            .map((res, idx) => (
                                <li key={idx} className="text-sm lg:text-lg">{res}</li>
                            ))
                        }
                    </ul>
                </div>

                <div className="mt-6 lg:px-42">
                    <h2 className="text-xl lg:text-2xl font-semibold">Requirements:</h2>
                    <ul className="list-disc list-inside">
                        {job.key_requirements
                            .split("\n")
                            .filter(line => line.trim() !== "")
                            .map((req, idx) => (
                                <li key={idx} className="text-sm lg:text-lg">{req}</li>
                            ))
                        }
                    </ul>
                </div>



                <p className="my-4 lg:px-42 lg:text-2xl font-bold mt-8">Similar Jobs in this category</p>
                <div className="grid gap-3 lg:gap-6 w-full lg:grid-cols-2 lg:px-42">
                    {currentJobs.map((x, index) => (
                        <Job
                            image={x.user_img_url}
                            id={x._id}
                            amount={x.max_budget}
                            date={formatTimestamp(x.timestamp)}
                            details={x.job_desc}
                            job_title={x.job_title}
                            location={x.location}
                            name={x.name}
                            urgent={x.is_urgent}
                            key={index}
                        />
                    ))}

                </div>
                <div className="w-full flex justify-center mt-6">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={Math.ceil(similarJobs.length / jobsPerPage)}
                        onPageChange={(page) => setCurrentPage(page)}
                    />
                </div>
            </div>

            <Footer />

            {/* Modals */}
            <ModalWrapper isOpen={modal === 1} onClose={() => setModal(0)}>
                <Access_Restrict
                    onClose={() => setModal(0)}
                    onNext={() => navigate('/artisan/subscription')}
                />
            </ModalWrapper>
            <ModalWrapper isOpen={modal === 2} onClose={() => setModal(0)}>
                <No_Profile onClose={() => setModal(0)} onNext={() => navigate('/signup')} />
            </ModalWrapper>
        </div>
    );
};

export default Single_Jober;
