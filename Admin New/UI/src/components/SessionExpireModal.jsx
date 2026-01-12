import { FaClock, FaUserCheck } from "react-icons/fa";
import { LuTriangleAlert } from "react-icons/lu";

const SessionExpiredModal = ({ onSignIn }) => {
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-[30rem] overflow-hidden">
                <div className="p-6 text-center flex flex-col items-center justify-center">
                    <div className="bg-amber-50 p-2 shadow-md rounded-full inline-block mb-3">
                        <FaClock color="orange" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-gray-900 mb-3">
                        You have been signed out
                    </h2>
                    <p className="text-xs text-gray-600 mb-6">
                        For your security, your session has timed out due to inactivity. Sign in
                        again to continue.
                    </p>
                    <button
                        onClick={onSignIn}
                        className="flex items-center justify-center gap-2 bg-primaryColor text-white py-2.5 px-4 rounded-full text-sm font-medium transition-colors"
                    >
                        <FaUserCheck className="w-4 h-4" />
                        Sign in again
                    </button>
                    <p className="mt-6 mb-2 text-xs text-blue-500 p-2 bg-blue-50 rounded-md flex items-center gap-2">
                        <LuTriangleAlert size={15} />
                        Automatic sign-out helps protect your account from unauthorized access.
                    </p>
                </div>
            </div>
        </div>
    );
};
export default SessionExpiredModal;