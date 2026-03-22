import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link, useNavigate } from "react-router-dom";
import { FaChevronLeft } from "react-icons/fa6";

const LearnMore = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />

            <div className="flex-1 p-4 lg:px-32 text-gray-800">
                {/* Back Button */}
                <div
                    onClick={() => navigate(-1)}
                    className="text-[#F7A900] text-sm items-center gap-2 flex cursor-pointer mb-4"
                >
                    <FaChevronLeft className="text-xs -mt-1" />
                    <p className="lg:text-2xl">Back to Artisan/Creatives</p>
                </div>

                {/* Content */}
                <div className="bg-white shadow-md rounded-lg p-4 lg:p-8">
                    <h1 className="text-2xl lg:text-4xl font-bold mb-4">
                        Why Was My Account Blocked?
                    </h1>

                    <p className="text-sm lg:text-base mb-4 leading-relaxed">
                        At <span className="font-semibold">Labour Market</span>, we’re
                        committed to maintaining a{" "}
                        <strong>safe, respectful, and trustworthy space</strong> for all
                        artisans, creatives, and customers. Your account may have been{" "}
                        <strong>temporarily blocked</strong> because of activity that
                        violates our{" "}
                        <Link
                            to="/user-agreement"
                            className="text-blue-600 underline hover:underline font-semibold"
                        >
                            User Agreement
                        </Link>{" "}
                        or{" "}
                        <Link
                            to="/privacy-policy"
                            className="text-blue-600 underline hover:underline font-semibold"
                        >
                            Terms of Service
                        </Link>
                        .
                    </p>

                    <h2 className="text-lg lg:text-xl font-semibold my-6 text-gray-800">
                        Common Reasons for Account Blocking
                    </h2>
                    <ul className="list-disc pl-6 text-sm  mb-6 lg:text-base space-y-1">
                        <li>Misrepresentation of services or identity</li>
                        <li>Inappropriate, offensive, or harmful content</li>
                        <li>Repeated complaints or negative interactions with other users</li>
                        <li>Attempting to transact outside the platform</li>
                        <li>Spam or fraudulent behavior</li>
                    </ul>

                    <h2 className="text-lg lg:text-xl font-semibold mb-6 text-gray-800">
                        What Happens During a Block
                    </h2>
                    <ul className="list-disc pl-6 mb-6 text-sm lg:text-base space-y-1">
                        <li>
                            You won’t be able to log in, list or offer services, or communicate
                            with other users.
                        </li>
                        <li>All pending transactions may be paused or canceled.</li>
                    </ul>
                    <p className="text-sm lg:text-base mb-4">
                        This is usually a <strong>temporary measure</strong> while we review
                        your account activity.
                    </p>

                    <h2 className="text-lg lg:text-xl font-semibold mb-2 text-gray-800">
                        How to Appeal
                    </h2>
                    <p className="text-sm lg:text-base my-6">
                        We understand that misunderstandings can happen. If you believe your
                        account was blocked in error, you can{" "}
                        <strong>submit an appeal</strong> by clicking the link below. Our
                        Trust & Safety team will review your case and get back to you within{" "}
                        <strong>3–5 business days.</strong>
                    </p>
                    <div className="text- mb-6"
                        onClick={ () => navigate('appeal')}
                    >
                        <p
                            className="inline-block underline cursor-pointer text-blue-600 rounded-lg text-sm lg:text-base font-semibold  transition-all duration-300"
                        >
                            👉 Submit an Appeal
                        </p>
                    </div>

                    <h2 className="text-lg lg:text-xl font-semibold my-6  text-gray-800">
                        How to Stay Compliant
                    </h2>
                    <ul className="list-disc pl-6 mb-4 text-sm lg:text-base space-y-1">
                        <li>
                            Read and follow our{" "}
                            <Link
                                to="/user-agreement"
                                className="text-blue-600 underline hover:underline font-semibold"
                            >
                                User Agreement
                            </Link>{" "}
                            &{" "}
                            <Link
                                to="/privacy-policy"
                                className="text-blue-600 underline hover:underline font-semibold"
                            >
                                Privacy Policy
                            </Link>
                        </li>
                        <li>Use honest and respectful communication</li>
                        <li>Keep all transactions within the platform</li>
                        <li>Represent yourself and your services accurately</li>
                    </ul>

                    <p className="text-sm lg:text-base mt-4">
                        We value your presence in the{" "}
                        <strong>Labour Market</strong> community and hope to resolve this
                        quickly. <br /> <br />
                        If you have any questions, feel free to {" "}
                        <Link
                            to="/contact"
                            className="text-blue-600 underline hover:underline font-semibold"
                        >  contact support
                        </Link>.
                    </p>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default LearnMore;
