import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import ClipLoader from "react-spinners/ClipLoader";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

const Rate = () => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [feedback, setFeedback] = useState("");
    const [loading, setLoading] = useState(false);

    // Load email + phone from localStorage
    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser); // convert string back to object
                setEmail(parsedUser.email || "user@example.com");
                setPhone(parsedUser.phone_no || "08012345678");
            } catch (err) {
                console.error("Error parsing user from localStorage:", err);
            }
        } else {
            setEmail("user@example.com");
            setPhone("08012345678");
        }
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!rating) {
            toast.error("Please select a rating!");
            return;
        }
        if (!feedback.trim()) {
            toast.error("Please enter your feedback!");
            return;
        }

        setLoading(true);

        setTimeout(() => {
            setLoading(false);
            toast.success("Thank you for your feedback!");
            setRating(0);
            setFeedback("");
        }, 4000);
    };

    return (
        <>
            <Navbar />
            <div className="min-h-[70vh] flex items-center justify-center bg-gray-100 p-4">
                <div className="bg-white rounded-2xl shadow-lg p-4 w-full max-w-lg">
                    <h2 className="text-lg font-semibold text-left mb-4">
                        Rate Labour Market
                    </h2>

                    {/* Stars */}
                    <div className="flex justify-center mb-4">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <svg
                                key={star}
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHover(star)}
                                onMouseLeave={() => setHover(0)}
                                xmlns="http://www.w3.org/2000/svg"
                                fill={(hover || rating) >= star ? "gold" : "gray"}
                                viewBox="0 0 24 24"
                                stroke="none"
                                className="w-10 h-10 cursor-pointer transition-colors duration-200"
                            >
                                <path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.823 
                       1.48 8.278L12 18.896l-7.416 4.511 
                       1.48-8.278L0 9.306l8.332-1.151z" />
                            </svg>
                        ))}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="bloc  text-gray-600">Email</label>
                            <input
                                type="email"
                                value={email}
                                readOnly
                                className="w-full text-gray-400  border-gray-300 p-2 border rounded-lg bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block  text-gray-600">Phone</label>
                            <input
                                type="text"
                                value={phone}
                                readOnly
                                className="w-full text-gray-400 p-2 border-gray-300 border rounded-lg bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600">Feedback</label>
                            <textarea
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                placeholder="Write your feedback..."
                                className="w-full text-gray-400 border-gray-300 p-2 border rounded-lg"
                                rows={4}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            {loading ? <ClipLoader size={20} color="#fff" /> : "Submit"}
                        </button>
                    </form>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default Rate;
