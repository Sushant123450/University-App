import React, { useState, } from "react";
import { useNavigate } from "react-router-dom";
import { FaBars } from "react-icons/fa";
import { LuSettings } from "react-icons/lu"; // <-- Make sure this is imported
import AvatarMenu from "../components/avatarMenu";
import GGGLogo from "../assets/ggg-image.jpg";
import { hasPermission } from "../utils/checkPermission";
import SettingsModal from "../components/SettingsModal";
import { useQuery } from "@tanstack/react-query";
import { getPermissions } from "../services/permission";
import { getRoleId } from "../utils/decryptToken";


const Navbar = ({ isSidebarOpen, toggleSidebar }) => {

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const handleSettings = () => {
    setIsSettingsModalOpen(() => !isSettingsModalOpen);
  };

  const { data: settingUserPermission = [1, 2, 3, 4], isLoading: isLoadingSettingUserPermission } = useQuery({
    queryKey: ["SettingUsersList"],
    queryFn: () => getPermissions("/setting-users-list"),
  });

  return (
    <>
      <nav className="flex items-center justify-between max-w-[133vw] bg-white px-4 py-1 transition-all duration-300 ">
        <div className="flex flex-row gap-2 items-center transition-all duration-300">
          <button
            onClick={toggleSidebar}
            className="p-2 text-primaryColor rounded-md focus:outline-none transition"
          >
            <FaBars className="w-6 h-6" />
          </button>
          <div
            className={`flex items-center h-10  transition-opacity duration-500 ease-in ${isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}>
            {
              isSidebarOpen &&
              <img
                src={GGGLogo}
                alt="Logo of GGG GERMANY GMBH"
                className="h-full w-auto"
              />
            }
          </div>
        </div>

        {/* Centered Heading */}
        <h1 className="absolute left-1/2 transform -translate-x-1/2 font-title font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-primaryColor whitespace-nowrap">
          GUS GERMANY GMBH
        </h1>


        {/* Right Section */}
        <div className="flex items-center gap-4 ml-auto">
          {(hasPermission(settingUserPermission, 1) || (getRoleId() === 1)) && (
            <button
              onClick={handleSettings}
              className="p-2 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300 transition"
              aria-label="Open settings"
            >
              <LuSettings className="text-primaryColor w-6 h-6" />
            </button>
          )}
          <AvatarMenu />
        </div>

      </nav >
      {
        isSettingsModalOpen && (
          <div className="fixed inset-28 z-[50]">
            <SettingsModal
              isOpen={isSettingsModalOpen}
              onClose={() => setIsSettingsModalOpen(false)}
              permissions={{ settingUserPermission }}
            />
          </div>
        )
      }

    </>
  );
};

export default Navbar;
