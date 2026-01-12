import { useParams, useNavigate, useLocation } from "react-router-dom";
import gusLogo from "../assets/ggg-image.jpg";
import { toast } from "react-toastify";
import React, { useEffect, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import axiosInstance from "../utils/axiosInterceptor";
import ChangePasswordModal from "../components/ChangePasswordModal";

const InvitePage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [sessionId, setSessionId] = useState("");

  // Extract email from query string
  const queryParams = new URLSearchParams(location.search);
  const email = queryParams.get("email");

  const handleChangePasswordClose = () => {
    setIsChangePasswordOpen(false);
    navigate("/");
  }

  // const acceptInvite = async () => {
  //   setLoading(true);
  //   try {
  //     const response = await axiosInstance.post(
  //       `/auth/accept-invite/${token}`
  //     );

  //     if (response.status === 200) {
  //       const { session } = response.data;
  //       setSessionId(session);
  //       if (!sessionId) {
  //         toast.error("Unauthorized access. Please log in.");
  //         navigate("/");
  //         return;
  //       }
  //       setIsChangePasswordOpen(true);
  //       setSuccess(true);
  //     }
  //   } catch (error) {
  //     if (error.response) {
  //       toast.error(error.response.data.message || "Something went wrong.");
  //     } else if (error.request) {
  //       toast.error("No response from server. Please try again.");
  //     } else {
  //       toast.error("Error: " + error.message);
  //     }
  //     navigate("/");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   acceptInvite();
  // }, [token, navigate]);

  const handleGoToLogin = () => {
    navigate(`/?email=${encodeURIComponent(email)}`);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-md w-full border border-gray-300">
        <img src={gusLogo} alt="Logo" className="w-40 h-auto mx-auto mb-6" />

        {/* {loading ? (
          <div className="flex flex-col items-center">
            <AiOutlineLoading3Quarters className="animate-spin text-3xl text-blue-600 mb-4" />
            <p className="text-gray-600 text-sm">
              Accepting your invitation...
            </p>
          </div>
        ) : success ? (
          <>
            <h2 className="text-2xl font-bold text-center text-green-700 mb-4">
              Success!
            </h2>
            <p className="text-center text-gray-700 text-md mb-3">
              User invitation accepted successfully.
              <br />
              A temporary password has been sent to your email address.
              <br />
            </p>
            <p className="text-center text-sm mb-3">
              Please check your email for the temporary password to log in.
            </p>
            <button
              onClick={handleGoToLogin}
              className="w-full bg-blue-600 text-white font-semibold py-2 px-6 rounded-md hover:bg-blue-700 transition duration-300"
            >
              Go to Login
            </button>
          </>
        ) : (
          <p className="text-red-600 text-center">
            Something went wrong. Please try again.
          </p>
        )} */}
        {isChangePasswordOpen && (
          <ChangePasswordModal onClose={handleChangePasswordClose} action="setPassword" token={token} />
        )}
      </div>
    </div>
  );
};

export default InvitePage;
