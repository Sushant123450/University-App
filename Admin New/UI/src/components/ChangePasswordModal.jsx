import React, { useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInterceptor";
import { LuX, LuEye, LuEyeOff } from "react-icons/lu";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { encryptText } from "../utils/AESencryption";
import { useNavigate } from "react-router-dom";
import { validatePassword } from "../utils/passwordValidator";

const ChangePasswordModal = ({ onClose, action, token }) => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!newPassword || !confirmPassword || (action === "changePassword" && !oldPassword)) {
      setError("Please fill in all fields.");
      return;
    }

    if (action === "changePassword" && oldPassword === newPassword) {
      setError("Old and New password cannot be the same.");
      return;
    }

    const passwordErrors = validatePassword(newPassword);
    if (passwordErrors.length > 0) {
      setError(passwordErrors.join("\n"));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }


    setLoading(true);
    try {
      let response;

      if (action === "changePassword") {
        const requestBody = {
          oldPassword: encryptText(oldPassword),
          newPassword: encryptText(newPassword),
        };

        response = await axiosInstance.put(`/auth/change-password`, requestBody);
        if (response.status === 200) {
          toast.success("Password changed successfully!");
          setOldPassword("");
          setNewPassword("");
          setConfirmPassword("");
        }

      } else if (action === "setPassword") {
        if (!token) {
          setError("Token is required to set password.");
          toast.error("Token is required to set password.");
        }
        const response = await axiosInstance.post(
          `/auth/accept-invite/${token}`, {
          newPassword: encryptText(newPassword),
        }
        );

        if (response.status === 200) {
          toast.success("Password set successfully!");
          onClose();
        }
      } else {
        // forceChangePassword
        const requestBody = {
          password: encryptText(newPassword),
        };

        response = await axiosInstance.put(`/auth/set-password`, requestBody);

      }

      if (response.data.success) {
        console.log("Password changed successfully!");

        toast.success("Password changed successfully!");

        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        toast.success(response.data.message || "Password changed successfully!");
      } else {
        setError(response.data.message || "Something went wrong.");
        toast.error(response.data.message || "Something went wrong.");
      }

      onClose();
    } catch (err) {
      const { status, data } = err.response || {};
      if (status === 400) {
        setError(data?.message || "Invalid request.");
        toast.error(data?.message || "Invalid request.");
      } else if (status === 500) {
        setError("A server error occurred. Please try again later.");
        toast.error("Server error. Please try again.");
      } else {
        setError("Unable to connect to server. Please check your network.");
        toast.error("Network error. Please try again.");
        console.error(err);

      }
    } finally {

      setLoading(false);
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50" onClick={onClose} />
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="bg-white shadow-lg rounded-2xl p-6 w-96 text-center" onClick={(e) => e.stopPropagation()}>
          <ToastContainer position="top-center" autoClose={3000} />
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Create New Password</h2>
            <button className="text-gray-600 hover:text-gray-800" onClick={onClose}><LuX className="text-lg" /></button>
          </div>

          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

          {action === "changePassword" && (
            <div className="relative w-full text-left mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Old Password</label>
              <input
                type={showOldPassword ? "text" : "password"}
                className="w-full border border-gray-300 rounded-md p-2 pr-10 focus:border-[#0055A4] focus:ring-[#0055A4]"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required={action === "changePassword"}
              />
              <span
                className="absolute top-[38px] right-3 text-gray-500 cursor-pointer"
                onClick={() => setShowOldPassword((prev) => !prev)}
              >
                {showOldPassword ? <LuEyeOff /> : <LuEye />}
              </span>
            </div>
          )}

          <div className="relative w-full text-left mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input
              type={showNewPassword ? "text" : "password"}
              className="w-full border border-gray-300 rounded-md p-2 pr-10 focus:border-[#0055A4] focus:ring-[#0055A4]"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <span
              className="absolute top-[38px] right-3 text-gray-500 cursor-pointer"
              onClick={() => setShowNewPassword((prev) => !prev)}
            >
              {showNewPassword ? <LuEyeOff /> : <LuEye />}
            </span>
          </div>

          <div className="relative w-full text-left mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input
              type={showConfirmPassword ? "text" : "password"}
              className="w-full border border-gray-300 rounded-md p-2 pr-10 focus:border-[#0055A4] focus:ring-[#0055A4]"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <span
              className="absolute top-[38px] right-3 text-gray-500 cursor-pointer"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
            >
              {showConfirmPassword ? <LuEyeOff /> : <LuEye />}
            </span>
          </div>

          <button
            className="mt-6 w-full rounded bg-[#0055A4] p-2 text-white hover:bg-[#6e41d3] disabled:opacity-50 flex justify-center items-center"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center">
                <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="ml-2 font-medium">Updating...</span>
              </div>
            ) : (
              "Set Password"
            )}
          </button>
        </div>
      </div>
    </>
  );
};

export default ChangePasswordModal;
