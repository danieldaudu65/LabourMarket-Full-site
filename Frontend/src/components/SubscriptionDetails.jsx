import React from "react"

const SubscriptionDetails = ({ selectedSub }) => {
  return (
    <ul className="mb-3 list-disc list-inside text-sm text-gray-700">
      {selectedSub.details.map((detail, i) => (
        <li key={i}>{detail}</li>
      ))}
    </ul>
  )
}

export default SubscriptionDetails
