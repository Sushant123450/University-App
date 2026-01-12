import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import gusLogo from '../assets/ggg-image-full.jpg';
import axiosInstance from '../utils/axiosInterceptor';
import { decryptText, encryptText } from '../utils/AESencryption';
import { validatePassword } from '../utils/passwordValidator';

const ResetPasswordPage = () => {
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState([]);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [tokenValid, setTokenValid] = useState(true);

    const { token } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        const updatedData = { ...formData, [name]: value };
        setFormData(updatedData);

        const validationErrors = validatePassword(updatedData.password);
        if (updatedData.password && updatedData.confirmPassword && updatedData.password !== updatedData.confirmPassword) {
            validationErrors.push('Passwords do not match');
        }

        setErrors(validationErrors);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validatePassword(formData.password);
        if (formData.password !== formData.confirmPassword) {
            validationErrors.push('Passwords do not match');
        }

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            setLoading(true);
            const encryptedPassword = encryptText(formData.password);

            await axiosInstance.patch('/auth/reset-password', {
                token,
                newPassword: encryptedPassword
            });

            toast.success('Password reset successfully!');
            setFormData({ password: '', confirmPassword: '' });

            const email = searchParams.get('email');    

            navigate(`/?email=${decryptText(email)}`);
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to reset password';
            toast.error(msg);
            setErrors([msg]);
        } finally {
            setLoading(false);
        }
    };

    if (!tokenValid) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100">
                <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full border border-gray-200 text-center">
                    <img src={gusLogo} alt="Logo" className="w-30 h-10 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-4 text-gray-800">Invalid Reset Link</h2>
                    <p className="mb-6 text-gray-600">This password reset link is invalid or has expired.</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-primaryColor text-white font-bold py-2 px-4 rounded-lg w-full hover:bg-primaryColor transition duration-300"
                    >
                        Return to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full border border-gray-200">
                <img src={gusLogo} alt="Logo" className="w-30 h-10 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Reset Password</h2>

                <form onSubmit={handleSubmit}>
                    {/* New Password */}
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            New Password
                        </label>
                        <div className="relative flex items-center">
                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                <FaLock />
                            </span>
                            <input
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter new password"
                                required
                                className="shadow-md appearance-none border rounded-lg w-full py-2 pl-10 pr-10 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <span
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500"
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Confirm Password
                        </label>
                        <div className="relative flex items-center">
                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                <FaLock />
                            </span>
                            <input
                                name="confirmPassword"
                                type={showPassword ? 'text' : 'password'}
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm new password"
                                required
                                className="shadow-md appearance-none border rounded-lg w-full py-2 pl-10 pr-10 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Unified Error Display */}
                    {errors.length > 0 && (
                        <ul className="text-red-600 text-sm mb-4 list-disc list-inside">
                            {errors.map((err, index) => (
                                <li key={index}>{err}</li>
                            ))}
                        </ul>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-primaryColor text-white font-bold py-2 px-4 rounded-lg w-full hover:bg-primaryColor transition duration-300 focus:outline-none focus:shadow-outline"
                    >
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="w-full text-center text-blue-900 hover:underline text-sm"
                    >
                        ← Back to Login
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
