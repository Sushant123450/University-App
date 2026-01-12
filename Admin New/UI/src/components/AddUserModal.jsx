import React, { useState } from "react";
import { FiCopy, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInterceptor";
import { useMutation, useQuery } from "@tanstack/react-query";

const fetchRoles = async () => {
  const response = await axiosInstance.get("/auth/getRolesList");
  return response.data;
};

const fetchOpenInviteLinks = async () => {
  const response = await axiosInstance.get("/auth/getOpenInviteLinks");
  return response.data;
};

const cancelOpenInviteLinks = async (id) => {
  const response = await axiosInstance.put(`/auth/cancelOpenInviteLinks/${id}`);
  return response.data;
}

const AddUserModal = ({ onClose, onSave }) => {
  const [mode, setMode] = useState("invite");

  const [openInviteFormData, setOpenInviteFormData] = useState({
    maxUsage: "",
    value: "",
    unit: "",
    roleId: "",
  });

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    roles: "",
  });

  const {
    data: roles = [],
    isLoading: rolesLoading,
    refetch: refetchRoles,
  } = useQuery({
    queryKey: ["getRolesList"],
    queryFn: fetchRoles,
  });

  const {
    data: generatedLinks = [],
    isLoading: linksLoading,
    refetch: refetchOpenInviteLink,
  } = useQuery({
    queryKey: ["openInviteLinks"],
    queryFn: fetchOpenInviteLinks,
  });

  const { mutate: cancelInvite } = useMutation({
    mutationFn: cancelOpenInviteLinks,
    onSuccess: () => {
      toast.success("Open Invite Link cancelled successfully!");
      refetchOpenInviteLink();
    },
    onError: (error) => {
      console.error("Error cancelling open invite link:", error);
      toast.error("Failed to cancel invite link.");
    }
  });


  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleOpenInviteInputChange = (e) => {
    const { name, value, type } = e.target;

    setOpenInviteFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Math.max(1, parseInt(value, 10)) : value,
    }));
  };

  const handleInviteUser = async () => {
    if (!formData.email || !formData.fullName || !formData.roles) {
      toast.warn("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const response = await axiosInstance.post(
        `/auth/invite`,
        {
          email: formData.email.toLowerCase(),
          fullName: formData.fullName,
          roleId: formData.roles,
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      const data = response.data;
      onSave(data);

      toast.success("User invited successfully!");
    } catch (error) {
      toast.error(error.response.data.message);
      console.log(error.response.data.message);

      console.error("Error inviting user:", error);

      let errorMessage = "Failed to invite user. Please try again.";

      if (error.response && error.response.data && error.response.data.error) {
        errorMessage = error.response.data.error;
      }

    } finally {
      setLoading(false);
    }
  };

  const handleGenerateLink = async () => {
    if (
      openInviteFormData.maxUsage === "" ||
      openInviteFormData.unit === "" ||
      openInviteFormData.value === "" ||
      openInviteFormData.roleId === ""
    ) {
      toast.error("All Fields are required to generate Open Invite Link");
      return;
    }

    const payload = {
      maxUse: openInviteFormData.maxUsage,
      expireValue: openInviteFormData.value,
      expireUnit: openInviteFormData.unit,
      roleId: openInviteFormData.roleId,
    };

    setLoading(true);
    try {
      const response = await axiosInstance.post(
        `/auth/generateOpenInvite`,
        payload
      );

      const data = response.data;

      if (response.status === 200) {
        handleCopyLink(data.inviteLink);
        refetchOpenInviteLink();
      } else {
        toast.error(`${data.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error generating invitation link:", error);
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to generate invitation link. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = (selectedLink) => {
    navigator.clipboard.writeText(selectedLink);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div
      className="bg-white p-4 sm:p-6 rounded-xl shadow-lg w-[400px] border border-gray-100 transform transition-all duration-300 mt-5"
      onClick={(e) => e.stopPropagation()}
    >
      <h2 className="text-md sm:text-xl font-bold text-gray-900 mb-4">
        Add User
      </h2>
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
          <button
            className={`px-4 py-1 sm:px-4 sm:py-1 text-xs sm:text-sm font-medium transition-all duration-200 rounded-lg ${mode === "invite"
              ? "bg-[#0055A4] text-white shadow-md"
              : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            onClick={() => setMode("invite")}
          >
            Invite User
          </button>
          <button
            className={`px-4 py-1 sm:px-4 sm:py-1 text-xs sm:text-sm font-medium transition-all duration-200 rounded-lg ${mode === "generate"
              ? "bg-[#0055A4] text-white shadow-md"
              : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            onClick={() => setMode("generate")}
          >
            Generate Link
          </button>
        </div>

        <div className="space-y-4">
          {mode === "invite" ? (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] transition-all duration-200"
                  placeholder="Enter first name"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email ID
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] transition-all duration-200"
                  placeholder="Enter email"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Role
                </label>
                <select
                  name="roles"
                  value={formData.roles}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] transition-all duration-200"
                >
                  <option value="">Select Role</option>
                  {roles.length > 0 &&
                    roles.map((role, index) => {
                      return (
                        <option key={index} value={role.id}>
                          {role.name}
                        </option>
                      );
                    })}
                </select>
              </div>
            </>
          ) : (
            <>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Maximum Usage (Number of people)
                <input
                  name="maxUsage"
                  type="number"
                  min="1"
                  value={openInviteFormData.maxUsage}
                  onChange={handleOpenInviteInputChange}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] transition-all duration-200"
                  placeholder="Enter maximum usage"
                />
              </label>

              <label className="block text-xs font-medium text-gray-700 mb-1">
                Expires in
                <div className="flex flex-row gap-x-2">
                  <input
                    type="number"
                    min="1"
                    name="value"
                    value={openInviteFormData.value}
                    onChange={handleOpenInviteInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] transition-all duration-200"
                    placeholder="Enter expiration time"
                  />
                  <select
                    value={openInviteFormData.unit}
                    name="unit"
                    onChange={handleOpenInviteInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] transition-all duration-200"
                  >
                    <option value="">--Select Time--</option>
                    <option value="hour">Hour</option>
                    <option value="day">Day</option>
                    <option value="week">Week</option>
                    <option value="month">Month</option>
                    <option value="year">Year</option>
                  </select>
                </div>
              </label>

              <label className="block text-xs font-medium text-gray-700 mb-1">
                Role
                <select
                  name="roleId"
                  value={openInviteFormData.roleId}
                  onChange={handleOpenInviteInputChange}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0055A4] focus:border-[#0055A4] transition-all duration-200"
                >
                  <option value="">--Select Role--</option>
                  {roles.length > 0 &&
                    roles.map((role, index) => {
                      if (role.name !== "Admin")
                        return (
                          <option key={index} value={role.id}>
                            {role.name}
                          </option>
                        );
                    })}
                </select>
              </label>

              <div className="flex flex-col space-y-3">
                <button
                  className={`bg-[#0055A4] text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-[#0055a4b0] transition-all duration-200 shadow-md ${loading ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                  onClick={handleGenerateLink}
                  disabled={loading}
                >
                  {loading ? "Generating..." : "Generate Link"}
                </button>
                {generatedLinks.length > 0 && (
                  <div className="space-y-3 mt-4">
                    {generatedLinks.map((link, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between w-full px-3 py-1 bg-white border border-gray-200 rounded-lg shadow-sm"
                      >
                        <div className="flex-1 min-w-0">
                          <span
                            className="text-sm text-gray-700 block truncate"
                            title={`Expires on: ${new Date(
                              link.expiresAt
                            ).toLocaleString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true,
                            })} \nRole: ${link.roleName} \nMax Use Left: ${link.maxUse
                              }`}
                          >
                            {link.openInviteLink}
                          </span>
                        </div>
                        <button
                          onClick={() => handleCopyLink(link.openInviteLink)}
                          className="ml-4 mt-1 text-gray-600 hover:text-blue-600 transition-all duration-200"
                          title="Copy link"
                        >
                          <FiCopy className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => cancelInvite(link.id)}
                          className="ml-4 mt-1 text-gray-600 hover:text-blue-600 transition-all duration-200"
                          title="Cancel link"
                        >
                          <FiX className="w-5 h-5 text-red-600" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {mode === "invite" && (
          <div className="flex justify-end gap-2 mt-4">
            <button
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-all duration-200 text-xs"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className={`bg-[#0055A4] text-white px-4 py-2 rounded-lg shadow-md text-xs font-medium hover:bg-[#0055a4b0] transition-all duration-200 ${loading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              onClick={handleInviteUser}
              disabled={loading}
            >
              {loading ? "Sending..." : "Invite"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddUserModal;
