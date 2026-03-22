import React from "react"
import SubscriptionDetails from "./SubscriptionDetails"

const SubscriptionCard = ({
  group,
  gIdx,
  planColors,
  selectedPlanIndex,
  handleRadioChange,
  handleDeactivateClick
}) => {
  const selectedSub = group.subscriptions[selectedPlanIndex] || group.subscriptions[0]

  return (
    <div
      className="rounded-lg relative border border-gray-300 shadow-lg p-4"
      style={{ backgroundColor: planColors[group.planName] || "#FFF" }}
    >
      <div className="flex gap-3 items-center mb-2">
        <img src={selectedSub.icon} alt="" />
        <h3 className="font-semibold text-lg">{group.planName}</h3>
      </div>

      <SubscriptionDetails selectedSub={selectedSub} />

      {/* Radio options */}
      <div className="mb-3 flex flex-col gap-1">
        {group.subscriptions.map((sub, sIdx) => {
          const isSelected = sIdx === selectedPlanIndex
          return (
            <label
              key={sIdx}
              className="flex items-center justify-between p-2 rounded-md cursor-pointer transition"
            >
              <span className="flex items-center">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleRadioChange(gIdx, sIdx)}
                  className="custom-checkbox mr-1"
                />
                <span className="text-sm text-gray-700">{sub.price}</span>
              </span>

              {sub.is_active && (
                <span className="text-xs text-white bg-green-500 px-2 py-0.5 rounded-full font-semibold">
                  ACTIVE
                </span>
              )}
            </label>
          )
        })}
      </div>

      <button
        onClick={() => handleDeactivateClick(selectedSub._id, selectedSub.is_active)}

        className={`text-xs px-3 py-1 rounded-md ${selectedSub.is_active ? "bg-red-500 text-white" : "bg-green-500 text-white"
          }`}
      >
        {selectedSub.is_active ? "Deactivate" : "Activate"}
      </button>

      <p className="text-xs absolute right-2 bottom-1 text-[#E82D2D] mt-2">
        Expires: <span>{selectedSub.expires_at}</span>
      </p>
    </div>
  )
}

export default SubscriptionCard
