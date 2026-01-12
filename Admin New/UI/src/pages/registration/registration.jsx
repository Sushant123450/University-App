import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { IoMdLock, IoMdEye, IoMdEyeOff } from "react-icons/io";
import CompanyLogo from "../../assets/ggg-image.jpg";
import { encryptText } from "../../utils/AESencryption";
import axiosInstance from "../../utils/axiosInterceptor";
import { toast } from "react-toastify";

export const RegistrationPage = () => {
  const [error, setError] = useState(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    password: "",
    confirmPassword: "",
  });

  const location = useLocation();
  const invitationToken = new URLSearchParams(location.search).get("token");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const navigate = useNavigate();

  const handleRegistration = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
    const fullName = formData.fullName;
    const encryptedEmail = encryptText(formData.email);
    const encryptedPassword = encryptText(formData.password);

    setLoading(true);
    try {
      if (invitationToken) {
        const response = await axiosInstance.post(
          `/auth/registerUsingOpenInvite/${invitationToken}`,
          {
            name: fullName,
            email: encryptedEmail,
            password: encryptedPassword,
          }
        );

        if (response.status !== 200) {
          throw new Error(
            response.data.message || "Registration failed. Please try again."
          );
        }
      } else {
        const response = await axiosInstance.post("/auth/signup", {
          name: formData.fullName,
          email: encryptedEmail,
          password: encryptedPassword,
        });

        if (response.status !== 200) {
          throw new Error(
            response.data.message || "Registration failed. Please try again."
          );
        }
      }
      toast.success("User Registered Successfully");
      navigate(`/?email=${encodeURIComponent(formData.email)}`);
    } catch (err) {
      console.error(err);
      const errorMessage =
        err?.response?.data.message ||
        err?.response?.data ||
        err?.message ||
        "An unexpected error occurred. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen">
      {/* Left Section */}
      <div className="w-full md:w-8/12 bg-white flex items-center justify-center py-12">
        <div className="w-full px-4 lg:px-8 py-6 max-w-lg">
          <h1 className="text-2xl md:text-3xl font-body font-bold text-center text-gray-800 mb-6">
            Registration
          </h1>
          <h4 className="text-center text-gray-400 mb-8 text-lg">
            By Registering, you agree to the{" "}
            <Link to="/terms" className="text-primaryColor underline">
              Terms of Use
            </Link>{" "}
            and{" "}
            <Link to="/privacy-policy" className="text-primaryColor underline">
              Privacy Policy
            </Link>
          </h4>
          {error && (
            <div className="text-red-500 text-center mb-4">{error}</div>
          )}
          <form onSubmit={handleRegistration}>
            <div className="mb-4">
              <label
                htmlFor="fullName"
                className="block text-lg text-gray-400 mb-2"
              >
                Full Name
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  placeholder="Enter your Full Name"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full text-lg border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                />
              </label>
            </div>

            <div className="mb-4">
              <label
                htmlFor="email"
                className="block text-lg text-gray-400 mb-2"
              >
                Email Address
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your Email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full text-lg border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                />
              </label>
            </div>

            {/* Password Field */}
            <div className="mb-4 relative">
              <label
                htmlFor="password"
                className="block  text-lg text-gray-400 mb-2"
              >
                Password
                <div className="relative mb-6">
                  <input
                    type={passwordVisible ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full text-lg border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    required
                  />

                  <div
                    className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                    onClick={() => setPasswordVisible((prev) => !prev)}
                  >
                    {passwordVisible ? (
                      <IoMdEyeOff className="text-gray-400" />
                    ) : (
                      <IoMdEye className="text-gray-400" />
                    )}
                  </div>
                </div>
              </label>
            </div>

            {/* Confirm Password Field */}
            <div className="mb-4 relative">
              <label
                htmlFor="confirm-password"
                className="block  text-lg text-gray-400 mb-2"
              >
                Confirm Password
                <div className="relative mb-6">
                  <input
                    type={confirmPasswordVisible ? "text" : "password"}
                    id="confirm-password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full text-lg border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    required
                  />
                  <div
                    className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                    onClick={() => setConfirmPasswordVisible((prev) => !prev)}
                  >
                    {confirmPasswordVisible ? (
                      <IoMdEyeOff className="text-gray-400" />
                    ) : (
                      <IoMdEye className="text-gray-400" />
                    )}
                  </div>
                </div>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className={`w-full bg-primaryColor text-white py-3 rounded-full transition ${loading
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-primaryColor"
                }`}
              disabled={loading}
            >
              {loading ? "Loading..." : "Register"}
            </button>
          </form>

          <div className="mt-4 text-center  text-xl text-gray-400">
            Already have an account?{" "}
            <Link to="/" className="text-primaryColor underline">
              Log in
            </Link>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="hidden md:flex md:w-4/12 bg-gray-100 flex-col items-center justify-center text-center p-6 lg:p-8">
        <img src={CompanyLogo} alt="Company Logo" className="w-[250px] mb-6" />
        <h3 className="font-body text-gray-400 text-xl lg:text-2xl mb-4">
          Streamline Your Projects, Simplify Your Workflow
        </h3>
        <ul className="text-gray-400 space-y-2">
          <li className="flex items-start">
            <span className="mr-2">•</span> Secure Login
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span> Easy Access to Your Account
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span> 24/7 Support
          </li>
        </ul>
      </div>
    </div>
  );
};

export default RegistrationPage;
