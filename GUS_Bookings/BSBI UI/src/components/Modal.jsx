import React from "react";
import { AiOutlineClose } from "react-icons/ai";

const Modal = ({ isOpen, onClose, children, size = "large" }) => {
  if (!isOpen) return null;

  const modalSizeClasses = {
    small: "w-full max-w-sm",
    medium: "w-full max-w-lg",
    large: "w-full max-w-2xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div
        className={`bg-white rounded-xl p-6 shadow-lg relative ${modalSizeClasses[size]}`}
      >
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          <AiOutlineClose size={20} />
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
