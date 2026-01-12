import React, { useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInterceptor";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserId } from "../utils/decryptToken";

const EditUserModal = ({ isOpen, user, onClose, fetchUsers }) => {
  if (!isOpen || !user) return null;
  const currentUserId = getUserId();

  const [updatedUser, setUpdatedUser] = useState(user);
  const [isLoading, setIsLoading] = useState(false);
  const [roles, setRoles] = useState([]);


  const handleSave = async () => {
    setIsLoading(true);
    const payload = {
      id: user.id,
      fullName: updatedUser.fullName,
      email: updatedUser.email,
      mobile: updatedUser.mobile,
      roleId: updatedUser.roleId,
      isActive: 1,
    };

    try {
      const response = await axiosInstance.put(`/users/edit`, payload);
      if (response.status === 200) {
        toast.success("User updated Successfully");
        onClose();
        fetchUsers();
      } else {
        console.error("Failed to update user:", response.data);
      }
    } catch (error) {
      console.error("Error while updating user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await axiosInstance.get(`/auth/getRolesList`);

      setRoles(response.data); // assuming the API returns an array of roles
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return (
    <div className="fixed inset-0 flex items-start justify-end">
      <div className="mr-4 md:mr-[41%] lg:mr-[40.5%]">
        <div
          className="bg-white p-4 sm:p-6 rounded-xl shadow-lg w-[400px] border border-gray-100 transform transition-all duration-300 mt-5"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            Edit User
          </h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] focus:outline-none"
                value={updatedUser.fullName || ""}
                onChange={(e) =>
                  setUpdatedUser({ ...updatedUser, fullName: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>

              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] focus:outline-none"
                value={updatedUser.roleId}
                onChange={(e) => {
                  setUpdatedUser({ ...updatedUser, roleId: e.target.value });
                }}
                disabled={currentUserId === user.id}
              >
                {roles.length > 0 &&
                  roles.map((role, index) => {
                    return (
                      <option key={index} value={role.id}>
                        {role.name}
                      </option>
                    );
                  })}
              </select>
              {currentUserId === user.id && (
                <p className="text-red-500 text-sm mt-2">
                  Cannot change own role.
                </p>
              )}
            </div>
            <div className="flex justify-end gap-4 mt-6">
              <button
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                className="bg-[#0055A4] text-white px-6 py-2 rounded-md shadow-md text-sm font-medium hover:bg-[#7648D9] transition"
                onClick={handleSave}
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div >
  );
};

export default EditUserModal;
