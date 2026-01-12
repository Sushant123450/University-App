import React, { useState, useEffect } from "react";
import { encryptText } from "../utils/AESencryption";
import { useNavigate } from "react-router-dom";
import { FaUser } from "react-icons/fa";
import gusLogo from "../assets/ggg-image-full.jpg";
import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInterceptor";

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const emailFromUrl = queryParams.get("email");

        if (emailFromUrl) {
            setEmail(emailFromUrl);
        }
    }, [location.search]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus(null);
        setLoading(true);

        try {
            const encryptedEmail = encryptText(email.trim().toLowerCase());

            const response = await axiosInstance.post("/auth/forgot-password", {
                email: encryptedEmail,
            });

            toast.success(response.data.message || "Reset link sent to your email!");
            setStatus({
                type: "success",
                message: response.data.message || "Reset link sent! Check your email.",
            });
        } catch (error) {
            if (error?.response?.status === 400) {
                toast.error(error?.response?.data?.message || "Invalid email address.");
                setStatus({
                    type: "error",
                    message: error?.response?.data?.message || "Invalid email address.",
                });
                setLoading(false);
                return;
            }
            toast.error(
                error?.response?.data?.message ||
                "Something went wrong. Please try again."
            );
            setStatus({
                type: "error",
                message:
                    error?.response?.data?.message ||
                    "Something went wrong. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full border border-gray-200">
                <img src={gusLogo} alt="Logo" className="w-30 h-10 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
                    Forgot Password
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="mb-6">
                        <label
                            className="block text-gray-700 text-sm font-medium mb-1"
                            htmlFor="email"
                        >
                            Email Address
                        </label>
                        <div className="relative flex items-center">
                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                <FaUser />
                            </span>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email address"
                                required
                                className="shadow-md appearance-none border rounded-lg w-full py-2 pl-10 pr-4 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-primaryColor text-white font-bold py-2 px-4 rounded-lg w-full hover:bg-primaryColor transition duration-300 focus:outline-none focus:shadow-outline mb-4"
                    >
                        {loading ? "Sending..." : "Send Reset Link"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="w-full text-center text-blue-900 hover:underline text-sm"
                    >
                        ← Back to Login
                    </button>
                </form>

                {status && (
                    <div
                        className={`mt-4 text-sm text-center ${status.type === "success" ? "text-green-600" : "text-red-600"
                            }`}
                    >
                        {status.message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForgotPasswordPage;