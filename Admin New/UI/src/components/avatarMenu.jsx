import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LuLogOut, LuSettings, LuKey, LuPenLine } from "react-icons/lu";
import { getEmail, getName, getRoleId } from "../utils/decryptToken";
import ChangePasswordModal from "./ChangePasswordModal";

const AvatarMenu = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const menuRef = useRef(null);
  const name = getName();
  const email = getEmail();
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsMenuOpen((prevState) => !prevState);
  };

  const handleClickOutside = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
      setIsMenuOpen(false);
    }
  };


  const handleChangePassword = () => {
    setIsChangePasswordOpen(true);
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/");
  };
  const handleChangePasswordClose = () => {
    setIsChangePasswordOpen(false);
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        className="flex items-center h-full w-full space-x-2 focus:outline-none"
        type="button"
        aria-expanded={isMenuOpen}
        aria-label="User menu"
        onClick={toggleMenu}
      >
        <div className="flex justify-center items-center h-12 w-12 text-2xl bg-primaryColor  text-white rounded-full">
          {getName()?.charAt(0).toUpperCase()}
        </div>
      </button>

      {isMenuOpen && (
        <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg z-50">
          <div className="p-4 text-center border-b border-gray-200">
            <p className="text-sm font-semibold text-gray-800">{name}</p>
            <p className="text-xs text-gray-500 truncate">{email}</p>
          </div>
          <ul className="py-2">
            <li>
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-md text-customGray bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300 rounded-md transition duration-150"
                onClick={handleChangePassword}
                aria-label="Change password"
              >
                <LuKey className="text-md" /> Change password
              </button>
            </li>
            <li>
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-md text-customGray bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300 rounded-md transition duration-150"
                onClick={handleLogout}
                aria-label="Logout"
              >
                <LuLogOut className="text-md" /> Logout
              </button>
            </li>
          </ul>
        </div>
      )}

      {/* Change Password Modal */}
      {isChangePasswordOpen && (
        <ChangePasswordModal onClose={handleChangePasswordClose} action={"changePassword"} />
      )}
    </div>
  );
};

export default AvatarMenu;
