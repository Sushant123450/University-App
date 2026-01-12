import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import gusLogo from "../assets/ggg-image.jpg"; 
import axiosInstance from "../utils/axiosInterceptor";


const EmailVerificationPage = () => {
  const [status, setStatus] = useState('loading'); 
  const location= useLocation();
  const navigate = useNavigate();
  const {token} = useParams();

  const verifyEmail = async () => {
    try {
      const urlParams = new URLSearchParams(location.search);
      const email = urlParams.get('email'); 

      if (!token) {
        throw new Error('No token provided');
      }

      // Make the request to verify the email
      const response = await axiosInstance.post(`/auth/verify-email/${token}`);

      // Check if response is successful
      if (response.status === 200) {
        setStatus('success');
        setTimeout(() => {
          // Redirect to login page after successful verification
          navigate(`/?email=${encodeURIComponent(email)}`);
        }, 3000);
      } else {
        throw new Error('Verification failed');
      }
    } catch (error) {
      console.error('Error verifying email:', error);
      setStatus('error');
    }
  };

  useEffect(() => {
    verifyEmail();
  }, [token, location.search]); // Add dependencies to ensure `token` and `location.search` are updated


  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-md w-full border border-gray-300">
        <img src={gusLogo} alt="Logo" className="w-40 h-auto mx-auto mb-6" />

        {status === 'loading' ? (
          <div className="flex flex-col items-center">
            <AiOutlineLoading3Quarters className="animate-spin text-3xl text-blue-600 mb-4" />
            <p className="text-gray-600 text-sm">Verifying your email...</p>
          </div>
        ) : status === 'success' ? (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-green-700 mb-4">
              Email Verified!
            </h2>
            <p className="text-md text-gray-700 mb-3">
              Redirecting you to login...
            </p>

          </div>
        ) : (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-4">
              Verification Failed
            </h2>

            <p className="text-md text-gray-700 mb-3">
              We couldn't verify your email. Please try again or contact support.
            </p>
            <button
              onClick={()=>{
                navigate("/")
              }}
              className="w-full bg-blue-600 text-white font-semibold py-2 px-6 rounded-md hover:bg-blue-700 transition duration-300"
            >
              Go to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailVerificationPage;