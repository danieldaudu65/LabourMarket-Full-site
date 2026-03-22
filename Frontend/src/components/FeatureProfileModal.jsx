import React, { useState } from "react";
import ModalWrapper from "./modalParent";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { apiRequest } from "../utils/api";

const FeatureProfileModal = ({ onClose, onNext, mode = "" }) => {
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate()
    const handleConfirm = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem("token");
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user || !user._id) {
                toast.error("User not found");
                setLoading(false);
                return;
            }

            const { ok, data } = await apiRequest(
                "/user_subscription/feature_profile",
                "POST",
                { _id: user._id },
                token
            );

            if (data.status === "ok") {
                toast.success("Profile featured successfully!");

                // Update localStorage
                localStorage.setItem("user_sub", JSON.stringify(data.subscription));

                // Notify parent to refresh user subscription
                onNext && onNext(data.subscription);

                onClose();
            } else {
                toast.error(data?.msg || "Failed to feature profile");
            }
        } catch (err) {
            console.error(err);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };




    return (
        <div className="bg-white  flex flex-col  rounded-lg shadow-lg w-80 lg:w-full m-auto">
            <h3 className="text-lg text-center py-4 font-semibold lg:text-xl lg:pt-8 mb-4">Feature Profile</h3>

            {mode === "Verified + StarterPlan" && (
                <p className="text-sm text-gray-600 text-center lg:text-lg px-3 -mt-2 mb-6">
                    You are not eligible to boost / feature your profile. Please upgrade to a Higher plan
                </p>
            )}

            {mode === "Verified + ConnectPlan" && (
                <div>
                    <p className="text-sm text-gray-600 text-center lg:text-lg  px-3 -mt-2 mb-6">
                        Are you sure you want to activate your profile boost/featured for this month? Your profile will get featured/boosted for 7 days this month.
                    </p>
                    <p className="text-red-600 px-3 text-xs mb-3 ml-2 lg:text-lg">   Want to be featured longer ? <a href="" className="underline text-blue-600">Switch plans</a></p>
                </div>
            )}
            {mode === "Verified + ElitePlan" && (
                <p className="text-sm text-gray-600 text-center lg:text-lg px-3 -mt-2 mb-6">
                    Are you sure you want to activate your profile boost/featured for this month?
                    Your profile will get featured/boosted for 14 days this month.
                </p>
            )}
            {mode === "Verified + ConnectPlan + Exhusted" && (
                <div>
                    <p className="text-sm text-gray-600 text-center lg:text-lg px-3 -mt-2 mb-6">
                        Sorry, you have exhausted your available feature/boost duration for this month.
                    </p>
                    <p className="text-red-600 px-3 text-xs mb-3 ml-2 lg:text-lg">   Want to be featured longer ? <a href="" className="underline text-blue-600">Switch plans</a></p>
                </div>
            )}
            {mode === "Verified + ElitePlan + Exhusted" && (
                <div>
                    <p className="text-sm text-gray-600 text-center lg:text-lg px-3 -mt-2 mb-6">
                        Sorry, you have exhausted your available feature/boost duration for this month. You will be able to activate this feature again after a month                    </p>
                </div>
            )}
            {mode === "unVerified" && (
                <p className="text-sm text-gray-600 text-center lg:text-lg px-3 -mt-2 mb-6">
                    Sorry this feature is not available to you. You need to be on a connect/Elite subscription to feature/boost your profile
                </p>
            )}

            {
                mode === "unVerified" && <div className="flex w-full">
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
            }
            {
                mode === "Verified + StarterPlan" && <div className="flex w-full">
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
            }

            {!(mode === "Verified + StarterPlan" || mode === "unVerified" || mode === "Verified + ElitePlan + Exhusted") && (
                <div className="flex w-full">
                    <button
                        className="px-4 p border mt-3 py-3 rounded-bl-lg border-gray-300 w-1/2 text-sm"
                        onClick={onClose}
                        disabled={loading}
                    >
                        No
                    </button>

                    <button
                        className="px-4 py border mt-3 py-3 rounded-br-lg border-gray-300 w-1/2 text-blue-600 text-sm"
                        onClick={handleConfirm}
                        disabled={loading}
                    >
                        {loading ? "Processing..." : "Yes"}
                    </button>
                </div>
            )}




        </div>
    );
};

export default FeatureProfileModal;
