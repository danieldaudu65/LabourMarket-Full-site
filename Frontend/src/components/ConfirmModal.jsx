import React from "react"
import ModalWrapper from "./modalParent"

const ConfirmModal = ({
  show,
  onClose,
  onConfirm,
  loading,
  actionLabel,
  message,
  title, // ✅ add title prop
}) => {
  if (!show) return null

  return (
    <ModalWrapper isOpen onClose={onClose}>
      <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg w-80">
          {/* ✅ Dynamic Title */}
          <h3 className="text-lg font-semibold text-center mt-6 p">
            {title || "Confirm"}
          </h3>

          {/* ✅ Message */}
          <p className="text-sm text-center p-6 text-gray-600 mb-2">
            {message || `Are you sure you want to ${actionLabel} this subscription?`}
          </p>

          {/* ✅ Buttons */}
          <div className="flex w-full">
            <button
              className="px-4 py-3 rounded-bl-md border border-gray-300 w-1/2 text-sm"
              onClick={onClose}
              disabled={loading}
            >
              No
            </button>
            <button
              className="px-4 py-3 rounded-br-md border border-gray-300 w-1/2 text-blue-600 text-sm"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? "Processing..." : "Yes"}
            </button>
          </div>
        </div>
      </div>
    </ModalWrapper>
  )
}

export default ConfirmModal
