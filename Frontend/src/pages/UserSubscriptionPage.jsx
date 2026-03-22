import React, { useState, useEffect } from "react"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"
import { apiRequest } from "../utils/api"
import { connect, elite, starter } from "../assets"
import toast, { Toaster } from "react-hot-toast"
import { useNavigate } from "react-router-dom"
import SubscriptionList from "../components/SubscriptionList"
import ConfirmModal from "../components/ConfirmModal"
import { subsription_options } from "../data"

const UserSubscriptionPage = () => {
  const navigate = useNavigate()
  const [subscriptions, setSubscriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showConfirm, setShowConfirm] = useState(false)
  const [modalType, setModalType] = useState(null) // "switch" | "toggle"
  const [actionLoading, setActionLoading] = useState(false)
  const [selectedGroupIndex, setSelectedGroupIndex] = useState(null)
  const [selectedPlanIndex, setSelectedPlanIndex] = useState(0)
  const [selectedSubId, setSelectedSubId] = useState(null)
  const [selectedSubStatus, setSelectedSubStatus] = useState(false)
  const [selectedPlanName, setSelectedPlanName] = useState("")
  const [selectedPlanPrice, setSelectedPlanPrice] = useState("")

  const planColors = {
    Starter: "#EEF6FF",
    Connect: "#E7FFDD",
    Elite: "#FFF0DD",
  }

  const fetchSubscriptions = async () => {
    try {
      const token = localStorage.getItem("token")
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user._id) throw new Error("User not found in local storage");

      const { ok, data } = await apiRequest(
        "/user_subscription/view_subscriptions",
        "POST",
        { _id: user._id }, // <-- send user._id here
        token
      );

      if (ok && data.status === "ok" && data.subscriptions.length > 0) {
        console.log(data);

        const formatted = data.subscriptions.map((sub) => {
          // Find the matching plan in subsription_options
          const planData = subsription_options.find(opt =>
            opt.type.toLowerCase() === sub.plan.toLowerCase()
          );

          let matchedPlan = null;
          if (planData) {
            matchedPlan = planData.plans.find(
              p =>
                String(p.duration).toLowerCase() === String(sub.duration).toLowerCase() ||
                p.label.toLowerCase().includes(String(sub.duration).toLowerCase())
            );
          }

          const priceLabel = matchedPlan ? matchedPlan.label : "N/A";
          const priceValue = matchedPlan ? matchedPlan.amount : 0;
          const totalCalls = matchedPlan ? matchedPlan.calls_count : 0;
          const totalMessages = matchedPlan ? matchedPlan.message_count : 0;

          return {
            planName: sub.plan,
            subscriptions: [
              {
                _id: sub._id,
                duration: sub.duration,
                price: priceLabel,
                amount: priceValue,
                is_active: sub.is_active,
                is_expired: sub.is_expired,
                expires_at: sub.expires_at,

                details: [
                  sub.no_of_calls_remaining < 0
                    ? "Unlimited call tokens"
                    : `${sub.no_of_calls_remaining} of ${totalCalls} call tokens used`,

                  sub.no_of_messages_remaining < 0
                    ? "Unlimited chat tokens"
                    : `${sub.no_of_messages_remaining} of ${totalMessages} chat tokens used`,

                  sub.no_of_featured_profile_days_remaining
                    ? `${sub.no_of_featured_profile_days_remaining} days Boost feature not yet activated`
                    : null,
                ].filter(Boolean),

                icon:
                  sub.plan.toLowerCase() === "starter"
                    ? starter
                    : sub.plan.toLowerCase() === "connect"
                      ? connect
                      : elite,
              },
            ],
          };
        });


        setSubscriptions(formatted);
        setSelectedGroupIndex(0);

        // 🟩 Store active plan exactly as it came from response
        const activeRawSub = data.subscriptions.find(sub => sub.is_active);
        if (activeRawSub) {
          localStorage.setItem("user_sub", JSON.stringify(activeRawSub));
        } else {
          localStorage.removeItem("user_sub");
        }

      } else {
        setSubscriptions([])
      }
    } catch (error) {
      console.error(error)
      toast.error("Failed to load subscriptions")
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {

    fetchSubscriptions()
  }, [])

  const handleRadioChange = (groupIdx, planIdx) => {
    setSelectedGroupIndex(groupIdx)
    setSelectedPlanIndex(planIdx)
  }

  // 🔸 When toggling active/inactive
  const handleDeactivateClick = (subId, isActive, planName, planPrice) => {
    // check if another plan is active and this one is different
    const hasActivePlan = subscriptions.some(group =>
      group.subscriptions.some(sub => sub.is_active && sub._id !== subId)
    )

    if (hasActivePlan && !isActive) {
      // user already has an active plan and wants to activate another one
      setSelectedSubId(subId)
      setSelectedSubStatus(isActive)
      setSelectedPlanName(planName)
      setSelectedPlanPrice(planPrice)
      setModalType("switch")
      setShowConfirm(true)
      return
    }

    // normal toggle (activate/deactivate current)
    setSelectedSubId(subId)
    setSelectedSubStatus(isActive)
    setSelectedPlanName(planName)
    setSelectedPlanPrice(planPrice)
    setModalType("toggle")
    setShowConfirm(true)
  }


  // 🔸 When switching to another plan
  const handleSwitchPlan = (planName, planPrice) => {
    setSelectedPlanName(planName)
    setSelectedPlanPrice(planPrice)
    setModalType("switch")
    setShowConfirm(true)
  }

  const confirmAction = async () => {
    const token = localStorage.getItem("token");

    if (modalType === "switch") {
      try {
        setActionLoading(true);

        // 1️⃣ Deactivate all other active subs
        for (const group of subscriptions) {
          for (const sub of group.subscriptions) {
            if (sub.is_active && sub._id !== selectedSubId) {
              const { ok, data } = await apiRequest(
                "/user_subscription/set_subscription_status",
                "POST",
                { sub_id: sub._id, status: false },
                token
              );

              console.log(`Deactivating sub ${sub._id}:`, ok, data);
            }
          }
        }

        // 2️⃣ Activate the new plan
        await apiRequest(
          "/user_subscription/set_subscription_status",
          "POST",
          { sub_id: selectedSubId, status: true },
          token
        );

        // ✅ Get the actual plan name from subscriptions
        const activeSub = subscriptions
          .flatMap(g => g.subscriptions)
          .find(s => s._id === selectedSubId);

        toast.success(`Switched to ${activeSub?.planName || "your plan"} successfully!`);

        // 3️⃣ Update local state
        const updated = subscriptions.map(group => ({
          ...group,
          subscriptions: group.subscriptions.map(sub => ({
            ...sub,
            is_active: sub._id === selectedSubId
          }))
        }));

        // 🟩 Store the full, raw array from API structure
        localStorage.setItem("user_sub", JSON.stringify(activeSub));

        await fetchSubscriptions();
      } catch (err) {
        console.error(err);
        toast.error("Error switching plan");
      } finally {
        setActionLoading(false);
        setShowConfirm(false);
      }
      return;
    }

    // 🔹 Normal activate/deactivate
    if (!selectedSubId) return;
    setActionLoading(true);
    try {
      const { ok, data } = await apiRequest(
        "/user_subscription/set_subscription_status",
        "POST",
        { sub_id: selectedSubId, status: !selectedSubStatus },
        token
      );

      if (ok && data.status === "ok") {
        toast.success(data.msg);

        const updated = subscriptions.map(group => ({
          ...group,
          subscriptions: group.subscriptions.map(sub =>
            sub._id === selectedSubId ? { ...sub, is_active: !selectedSubStatus } : sub
          )
        }));

        const activePlan = updated
          .flatMap(g => g.subscriptions)
          .find(s => s.is_active);

        if (activePlan) {
          localStorage.setItem("user_sub", JSON.stringify(activePlan));
        } else {
          localStorage.removeItem("user_sub");
        }

        await fetchSubscriptions();
      } else {
        toast.error(data.msg || "Failed to update subscription");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating subscription");
    } finally {
      setActionLoading(false);
      setShowConfirm(false);
    }
  };



  // Dynamic message for modal
  // Dynamic message for modal (safe and clean)
  const getModalMessage = () => {
    const planName = selectedPlanName ? selectedPlanName.toLowerCase() : "this"
    const planPrice = selectedPlanPrice || ""

    if (modalType === "switch") {
      return `Are you sure you want to switch to the ${planName} plan of ${planPrice}? Your balance call/chat tokens will be used up before the new plan.`
    } else {
      return `Are you sure you want to ${selectedSubStatus ? "deactivate" : "activate"
        } your current ${planName} plan of ${planPrice}? Your balance call/chat tokens will remain available for use until its expiry date.`
    }
  }



  return (
    <>
      <Toaster position="top-right" />
      <Navbar />
      <div className="p-4 lg:px-34 lg:py-12 bg-gray-50 min-h-screen">
        <h2 className="text-xl font-bold mb-1 flex justify-center lg:justify-start">
          <span className="text-orange-400 text-3xl lg:text-5xl font-extrabold">/</span>
          My Subscription Plans
        </h2>
        <p className="mb-6 text-center lg:text-left font-semibold text-gray-600">
          You have the following plans active
        </p>
        <p
          onClick={() => navigate("/artisan/subscription")}
          className="flex justify-end text-blue-400 cursor-pointer text-xs lg:text-lg mb-3"
        >
          View all plans &gt;
        </p>

        <SubscriptionList
          subscriptions={subscriptions}
          planColors={planColors}
          selectedPlanIndex={selectedPlanIndex}
          loading={loading}
          handleRadioChange={handleRadioChange}
          handleDeactivateClick={handleDeactivateClick}
          handleSwitchPlan={handleSwitchPlan} // 🔸 Added for switch feature
        />
      </div>

      <ConfirmModal
        show={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmAction}
        loading={actionLoading}
        message={getModalMessage()}
        title={
          modalType === "switch"
            ? "Switch Plan"
            : selectedSubStatus
              ? "Deactivate Current Plan"
              : "Activate Current Plan"
        }
        actionLabel={
          modalType === "switch"
            ? "switch plan"
            : selectedSubStatus
              ? "deactivate"
              : "activate"
        }
      />

      <Footer />
    </>
  )
}

export default UserSubscriptionPage
