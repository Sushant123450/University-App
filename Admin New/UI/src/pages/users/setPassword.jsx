import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useNavigate } from 'react-router-dom';

import { useEffect } from "react";


const navigate = useNavigate();

const setPassword = () => {
   const [newPassword, setNewPassword] = useState("");
    return(
          <>
                  {/* Removed the opacity and black effect */}
                  <div className="fixed inset-0 z-40 bg-black/50" 
                  style={{ transform: "scale(1.33)", transformOrigin: "top left" }}
                  onClick={() => {
                    
                    navigate("/login");
                  }}
                  />
                  
                  {/* Modal Content */}
                  <div className="fixed inset-0 flex items-center justify-center z-50">
                    <div className="bg-white shadow-lg rounded-2xl p-6 w-96 text-center" onClick={(e) => e.stopPropagation()}>
                    <ToastContainer 
                      position="top-center"
                      autoClose={3000}
                      hideProgressBar={false}
                      newestOnTop={false}
                      closeOnClick
                      rtl={false}
                      pauseOnFocusLoss
                      draggable
                      pauseOnHover
                    />
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold">Create New Password</h2>
                        <button className="text-gray-600 hover:text-gray-800 transition" onClick={onClose} aria-label="Close">
                          <LuX className="text-lg" />
                        </button>
                      </div>
              
                      {/* {error && <p className="text-red-500 text-sm">{error}</p>} */}
              
                      <div className="w-full text-left mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                        <input
                          type="password"
                          className="w-full border border-gray-300 rounded-md p-2 focus:border-[#0055A4] focus:ring-[#0055A4]"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                      </div>
              
                      <div className="w-full text-left mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                        <input
                          type="password"
                          className="w-full border border-gray-300 rounded-md p-2 focus:border-[#0055A4] focus:ring-[#0055A4]"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
              
                      <button
                        className="mt-6 w-full rounded bg-[#0055A4] p-2 text-white hover:bg-[#6e41d3] disabled:opacity-50 flex justify-center items-center"
                        onClick={handleSetPassword}
                        // disabled={loading}
                      >Set Password
                        {/* {loading ? (
                          <div className="flex justify-center items-center">
                            <div className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span className="ml-2 text-white font-medium">Updating...</span>
                          </div>
                        ) : (
                          ""
                        )} */}
                      </button>
                    </div>
                  </div>
                </>


    );

}
export default setPassword;