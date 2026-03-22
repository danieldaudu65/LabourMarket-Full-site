import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { apiRequest } from '../utils/api';
import { useNavigate } from 'react-router-dom';

const VerificationProfile = ({ onClose }) => {
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate()
    const handleVerify = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("Please login first");
                return;
            }

            const { ok, data } = await apiRequest("/artisan/verify", "POST", {}, token);

            if (ok) {
                toast.success("Verification request submitted successfully!");
                onClose();
            } else {
                toast.error(data?.msg || "Failed to start verification");
            }
        } catch (err) {
            console.error(err);
            toast.error("Error sending verification request");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white  pt-6  rounded-lg shadow-lg w-80 m-auto text-center">
            <h3 className="text-lg font-semibold mb-4">Get Verified</h3>
            <p className="text-sm text-gray-600 mb-6 px-4">
                Sorry this feature is not available to you. You need to be on an Elite subscription plan to verify your account
            </p>

            <div className="flex w-full">
                <button
                    className="px-4 p border mt-3 py-3 rounded-bl-lg  border-gray-300 w-1/2 text-sm"
                    onClick={onClose}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button
                    className="px-4 py border mt-3 py-3  rounded-br-lg border-gray-300 w-1/2 text-blue-600  text-sm"
                    onClick={() => navigate('/artisan/subscription')}
                    disabled={loading}
                >
                    View Plans
                </button>
            </div>

        </div>
    );
};

export default VerificationProfile;
