import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaUser, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import gusLogo from "../../assets/ggg-image.jpg";
import { encryptText } from "../../utils/AESencryption";
import { loginUser } from "../../services/auth";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import ChangePasswordModal from "../../components/ChangePasswordModal";
import { isValidToken } from "../../utils/decryptToken";
import { getMenuItems } from "../../services/menu";

const LogInPage = () => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [showForceModal, setShowForceModal] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  // const { menuItems, fetchMenuItems } = useMenu();
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const emailFromUrl = queryParams.get("email");

    if (emailFromUrl) {
      setEmail(emailFromUrl);
    }
  }, [location.search]);

  const navigateAfterLogin = async () => {
    const menuItems = await getMenuItems();
    if (menuItems && menuItems.length > 0) {
      let firstPath;
      for (let item of menuItems) {
        if (item.subItems.length > 0)
          if (item.subItems.path !== "") {
            firstPath = item.subItems[0].path;
            break
          }
      }
      navigate(firstPath);
    }
    else {
      localStorage.removeItem("token")
      navigate("/");
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const encryptedEmail = encryptText(email.toLowerCase());
    const encryptedPassword = encryptText(password);

    loginUser(encryptedEmail, encryptedPassword)
      .then((result) => {
        if (result && !result.error) {
          const token = result.data.token;

          const decodedToken = jwtDecode(token);
          const userId = decodedToken.userId;
          const roleId = decodedToken.roleId;
          localStorage.setItem("token", token);
          localStorage.setItem("userId", userId);
          sessionStorage.removeItem("inviteLink");

          if (result.forcePassChange === true) {
            setShowForceModal(true);
          }
          return Promise.resolve({ token, result, roleId });
        } else {
          return Promise.reject("Login failed, no token returned");
        }
      })
      .then(async ({ result, roleId }) => {
        setPassword("");
        if (result.forcePassChange === true) {
          setShowForceModal(true);
        }
        else {
          navigateAfterLogin();
          return;
        }
        throw Error("Valid Path not found")
      })
      .catch((error) => {
        console.error("Error logging in:", error);
      });
  };

  useEffect(() => {
    if (isValidToken) navigateAfterLogin();
  }, [])

  return (
    <>
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full border border-gray-200">
          <img src={gusLogo} alt="Logo" className="w-30 h-10 mx-auto mb-4 " />
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
            Sign in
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
                  type="email" // Corrected input type
                  id="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                  }}
                  placeholder="Enter your email address"
                  required
                  className={`shadow-md appearance-none border rounded-lg w-full py-2 pl-10 pr-10 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
            </div>
            <div className="mb-6">
              <label
                className="block text-gray-700 text-sm font-medium mb-1"
                htmlFor="password"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  <FaLock />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                  }}
                  placeholder="Enter your password"
                  required
                  className={`shadow-md appearance-none border rounded-lg w-full py-2 pl-10 pr-10 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                <span
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
            </div>
            <button
              type="submit"
              className="bg-primaryColor text-white font-bold py-2 px-4 rounded-lg w-full hover:bg-primaryColor transition duration-300 focus:outline-none focus:shadow-outline"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
      {showForceModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black bg-opacity-50">
          <ChangePasswordModal
            action={"forceChangePassword"}
            onClose={() => {
              localStorage.clear();
              sessionStorage.clear();
              setShowForceModal(false);
              toast.error("Change Password is required");
            }}
          />
        </div>
      )}
    </>
  );
};

export default LogInPage;
