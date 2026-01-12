import React from "react";
import { useNavigate } from "react-router-dom";

const UnauthorizedPage = () => {
    const navigate = useNavigate();

    const handleGoLogin = () => {
        navigate("/login"); // Adjust route as needed
    };

    return (
        <div className="min-h-screen flex items-center justify-center text-primaryColor px-4">
            <div className="text-center animate__animated animate__fadeIn">
                <h1 className="text-9xl font-bold mb-4">401</h1>
                <h2 className="text-4xl font-semibold mb-6">Unauthorized Access</h2>
                <p className="text-lg text-gray-400 mb-8">
                    You don't have access to any page
                </p>
            </div>
        </div>
    );
};

export default UnauthorizedPage;
