import React, { useState } from "react";
import axiosInstance from "../utils/axiosInterceptor";
import UserDetailsTable from "./UserDetailsPopup";
import RoleDetailsTable from "./RoleDetailsTable";
import AddUserModal from "./AddUserModal";
import AddRoleModal from "./AddRoleModal";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { hasPermission } from "../utils/checkPermission";
import { getRoleId } from "../utils/decryptToken";

const fetchUsers = async () => {
  const { data } = await axiosInstance.get(`/users/all`);
  return data;
};

const fetchRoles = async () => {
  const { data } = await axiosInstance.get(`/auth/getAllRoles`);
  return data;
};


const SettingsModal = ({ isOpen, onClose, permissions }) => {

  const { settingUserPermission, } = permissions;
  const default_tab = hasPermission(settingUserPermission, 1) ? "users" : "roles";
  const [activeTab, setActiveTab] = useState(default_tab);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const queryClient = useQueryClient();

  const {
    data: users = [],
    isLoading: usersLoading,
    error: usersError,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
    retry: false,
    enabled: isOpen && activeTab === "users" && hasPermission(settingUserPermission, 1),
  });

  const {
    data: roles = [],
    isLoading: rolesLoading,
    error: rolesError,
    refetch: refetchRoles,
  } = useQuery({
    queryKey: ["rolesDetailList"],
    queryFn: fetchRoles,
    retry: false,
    enabled: isOpen && activeTab === "roles" && getRoleId() === 1,
  });

  const handleAddClick = () => {
    if (activeTab === "users") {
      setIsAddUserOpen(true);
    } else {
      setIsAddRoleOpen(true);
    }
  };

  const handleAddUserClose = () => {
    setIsAddUserOpen(false);
  };

  const handleAddRoleClose = () => {
    setIsAddRoleOpen(false);
  };

  const handleAddUserSave = async () => {
    queryClient.invalidateQueries(["users"]);
    setIsAddUserOpen(false);
  };

  const handleAddRoleSave = async () => {
    queryClient.invalidateQueries(["rolesDetailList"]);
    setIsAddRoleOpen(false);
  };

  const handleBackdropClick = (e) => {
    e.stopPropagation();
    if (isAddUserOpen) {
      handleAddUserClose();
    } else if (isAddRoleOpen) {
      handleAddRoleClose();
    } else {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed top-[4rem] inset-0 flex items-start justify-end z-50 shadow-[0px_0px_4px_0px_rgba(0,0,0,0.7)]"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white w-[40%] rounded-lg shadow-[0px_0px_4px_0px_rgba(0,0,0,0.7)] pl-5 pr-5 pt-3 pb-2"
        style={{ borderTop: "3px solid #0055A4" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-2">
          <h2 className="text-lg font-semibold">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black font-bold"
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-4">
          {
            hasPermission(settingUserPermission, 1) &&
            <button
              className={`px-4 py-2 font-medium text-sm flex items-center ${activeTab === "users"
                ? "text-primaryColor border-b-2 border-[#0055A4]"
                : "text-gray-500 hover:text-gray-700"
                }`}
              onClick={() => setActiveTab("users")}
            >
              Users
            </button>
          }
          {
            getRoleId() === 1 &&
            <button
              className={`px-4 py-2 font-medium text-sm flex items-center ${activeTab === "roles"
                ? "text-primaryColor border-b-2 border-[#0055A4]"
                : "text-gray-500 hover:text-gray-700"
                }`}
              onClick={() => setActiveTab("roles")}
            >
              Roles and Permissions
            </button>
          }
        </div>

        <div className="flex justify-between items-center mt-3">
          <h3 className="text-md font-medium text-[#16141b]">
            {activeTab === "users" ? "Users" : "Roles and Permissions"}
          </h3>
          {(activeTab === "users" && hasPermission(settingUserPermission, 3) || (getRoleId() === 1 && activeTab === "roles")) && (
            <button
              className="bg-[#0055A4] text-white p-1.5 rounded-full shadow-md hover:bg-[#0055a4c2] transition"
              onClick={handleAddClick}
              aria-label="Add"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          )}
        </div>

        <div className="mt-4">
          {activeTab === "users" ? (
            usersLoading ? (
              <p>Loading users...</p>
            ) : usersError ? (
              <p className="text-red-500">{usersError.message}</p>
            ) : (
              <UserDetailsTable users={users} fetchUsers={refetchUsers} permissions={settingUserPermission} />
            )
          ) : rolesLoading ? (
            <p>Loading roles...</p>
          ) : rolesError ? (
            <p className="text-red-500">{rolesError.message}</p>
          ) : (
            <RoleDetailsTable roles={roles} fetchRoles={refetchRoles} />
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {isAddUserOpen && (
        <div className="fixed inset-0 flex items-start justify-end z-50">
          <div className="mr-4 md:mr-[41%] lg:mr-[40.5%]">
            <AddUserModal
              onClose={handleAddUserClose}
              onSave={handleAddUserSave}
            />
          </div>
        </div>
      )}

      {/* Add Role Modal */}
      {isAddRoleOpen && (
        <div className="fixed inset-0 flex items-start justify-end z-50">
          <div className="mr-4 md:mr-[41%] lg:mr-[40.5%]">
            <AddRoleModal
              onClose={handleAddRoleClose}
              onSave={handleAddRoleSave}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsModal;