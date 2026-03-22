import React, { useState, useEffect } from "react";
import { subsription_options } from "../data";
import ModalWrapper from "./modalParent";
import Success_Prompt from "./Success_Prompt";
import { apiRequest } from "../utils/api";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { API_URL } from "../confiq";
import { useNavigate, useLocation } from "react-router-dom"; // ✅ added useLocation for proper location handling

// ✅ socket initialization outside component
const socket = io(API_URL, {
  transports: ["websocket", "polling"],
  withCredentials: true,
});

const Plan = () => {
  const [modal, setModal] = useState(false);
  const [selectedSub, setSelectedSub] = useState(null);
  const [activePlan, setActivePlan] = useState(null);

  const [activeDuration, setActiveDuration] = useState(null);


  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation(); // ✅ ensures `location.search` works properly
  useEffect(() => {
    const storedSub = JSON.parse(localStorage.getItem("user_sub"));
    if (storedSub && storedSub.is_active) {
      setActivePlan({
        type: storedSub.plan.toLowerCase(),
        duration: storedSub.duration, // 👈 add this
      });
      setActiveDuration(storedSub.duration); // <-- store duration too

    }
  }, []);


  // ✅ Listen for Paystack payment updates via WebSocket
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const paymentRef = searchParams.get("ref");

    if (!paymentRef) return;

    console.log("Listening for payment ref:", paymentRef);

    socket.on(`receive-payment-status-${paymentRef}`, (data) => {
      console.log("Payment update received:", data);

      if (data.payment_status === "success") {
        toast.success("Payment successful! Redirecting...");
        setTimeout(() => navigate("/login"), 1500);
      } else if (data.payment_status === "failed") {
        toast.error("Payment failed. Please try again.");
      }
    });

    return () => {
      socket.off(`receive-payment-status-${paymentRef}`);
    };
  }, [location, navigate]); // ✅ include navigate to silence warnings

  // ✅ Trigger subscription immediately when plan selected
  const handlePlanSelect = (sub, plan) => {
    setSelectedSub(sub);
    setSelectedPlan({ ...plan, type: sub.type });
    handleSubscribe({ ...plan, type: sub.type });
  };

  // ✅ Subscription handler
  const handleSubscribe = async (planToSubscribe = null) => {
    const plan = planToSubscribe || selectedPlan;
    if (!plan) {
      toast.error("Please select a subscription plan.");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const payload = {
        plan: plan.type.toLowerCase(),
        duration: plan.duration,
        calls_count: plan.calls_count,
        message_count: plan.message_count,
        featured_profile_count: plan.featured_profile_count,
        amount: plan.amount,
      };
      console.log("Subscription payload:", payload);

      const { ok, data } = await apiRequest(
        "/user_subscription/create_subscription",
        "POST",
        payload,
        token
      );

      if (ok && data.status === "ok") {
        toast.success("Subscription created successfully!");
        window.location.href = data.response.data.authorization_url;
      } else {
        toast.error(data.msg || "Failed to create subscription");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 lg:p-16 lg:px-24 lg:h-[80vh] lg:text-left">
      <h2 className="text-xl text-center lg:text-left font-bold mb-1">
        Subscription Plans
      </h2>
      <p className="mb-4 text-center lg:text-2xl lg:font-bold my-3 lg:text-left text-gray-600 lg:text-black">
        Choose a plan that best fits your needs
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {subsription_options.map((sub, idx) => (
          <div
            key={idx}
            onClick={() => setSelectedSub(sub)}
            style={{
              backgroundColor: sub.color,
              border:
                selectedSub?.type === sub.type
                  ? "2px solid #0C67CD"
                  : "2px solid transparent",
            }}
            className="rounded-xl flex flex-col justify-between p-4 shadow-md cursor-pointer transition"
          >
            <div className="relative">
              <div className="flex items-center justify-start gap-2 mb-4">
                {sub.image && (
                  <img
                    src={sub.image}
                    alt={sub.type}
                    className="w-6 h-6"
                  />
                )}
                <h3 className="text-lg font-semibold">{sub.type}</h3>
              </div>

              {activePlan?.type === sub.type.toLowerCase() && (
                <span className="text-xs absolute right-0 top-0 font-bold text-white bg-[#149E4B] px-2 py-1 rounded-sm">
                  ACTIVE
                </span>
              )}


              <ul className="mb-2 text-sm text--700">
                {sub.what_can_do?.map((item, index) => (
                  <li key={index} className="flex text-xs items-center">
                    <span className="text-green-600 border border-gray-300 p-0.5 mr-2 px-2">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <ul className="text-sm text--600">
                {sub.what_cant_do?.map((item, index) => (
                  <li key={index} className="flex">
                    <p className="border border-gray-300 text-sm mr-2 p-0.5">❌</p>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="my-4 flex gap-2">
              {sub.plans.map((plan) => (
                <label
                  key={plan.id}
                  className={`flex rounded-2xl text-white items-center gap-2 p-2 cursor-pointer border ${selectedPlan?.id === plan.id ||
                    (activePlan &&
                      activePlan.type === sub.type.toLowerCase() &&
                      activePlan.duration === plan.duration)
                    ? "border-[#0C67CD] bg-blue-50"
                    : "border-gray-300"
                    }`}
                  style={{ backgroundColor: plan.color || sub.color }}
                  onClick={() => handlePlanSelect(sub, plan)}
                >
                  <input
                    type="radio"
                    name="subscriptionPlan"
                    checked={
                      selectedPlan?.id === plan.id ||
                      (activePlan &&
                        activePlan.type === sub.type.toLowerCase() &&
                        activePlan.duration === plan.duration) // 👈 match active plan
                    } readOnly
                  />
                  <span className="text-[8px] font-semibold">{plan.label}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ✅ Modal - unchanged */}
      {modal && (
        <ModalWrapper isOpen onClose={() => setModal(false)}>
          <Success_Prompt onClose={() => setModal(false)} sub={selectedSub} />
        </ModalWrapper>
      )}
    </div>
  );
};

export default Plan;
