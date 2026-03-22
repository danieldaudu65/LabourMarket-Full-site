import React from "react"
import SubscriptionCard from "./SubscriptionCard"
import Loader from "./Loader"

const SubscriptionList = ({
  subscriptions,
  planColors,
  selectedPlanIndex,
  loading,
  handleRadioChange,
  handleDeactivateClick
}) => {
  if (loading)
    return <Loader />

  if (subscriptions.length === 0)
    return <p className="text-center text-gray-500 mt-4">No active subscriptions</p>

  return (
    <div className="grid lg:grid-cols-3 gap-6 mx-auto">
      {subscriptions.map((group, gIdx) => (
        <SubscriptionCard
          key={gIdx}
          group={group}
          gIdx={gIdx}
          planColors={planColors}
          selectedPlanIndex={selectedPlanIndex}
          handleRadioChange={handleRadioChange}
          handleDeactivateClick={(subId, isActive) => handleDeactivateClick(subId, isActive)}
        />
      ))}
    </div>
  )
}

export default SubscriptionList
