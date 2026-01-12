import React, { useState } from "react";
import { AiOutlineEdit } from "react-icons/ai";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Switch } from "@mui/material";
import axiosInstance from "../utils/axiosInterceptor";
import EditRoleModal from "./EditRoleModal.jsx";

const RoleDetailsTable = ({ roles, fetchRoles }) => {


  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState({});
  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const queryClient = useQueryClient();

  const { mutate: toggleRoleStatus } = useMutation({
    mutationFn: async ({ roleId }) => {
      const response = await axiosInstance.patch(`/auth/role/${roleId}/status`);
      return response.data;
    },

    onMutate: async ({ roleId }) => {
      await queryClient.cancelQueries({ queryKey: ['rolesDetailList'] });

      const previousRoles = queryClient.getQueryData(['rolesDetailList']);

      queryClient.setQueryData(['rolesDetailList'], (old) =>
        old.map(role =>
          role.id === roleId
            ? { ...role, isActive: !role.isActive }
            : role
        )
      );
      return { previousRoles };
    },
    onError: (err, { roleId }, context) => {
      queryClient.setQueryData(['rolesDetailList'], context.previousRoles);
      console.error("Error updating role status:", err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['rolesDetailList'] });
    }
  });

  const handleToggle = (roleId) => {
    toggleRoleStatus({ roleId });
  };

  return (
    <div className="w-full max-h-[300px] overflow-y-auto rounded-md shadow-[0px_0px_4px_0px_rgba(0,0,0,0.25)] mb-4">
      {roles.length > 0 ? (
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-gray-100 z-20">
            <tr className="bg-gray-100">
              <th className="p-2 text-left text-sm font-semibold text-[#1d1f2c]">
                Role Name
              </th>
              <th className="p-2 text-sm font-semibold text-[#1d1f2c] ">
                Status
              </th>
              <th className="p-2 text-left text-sm font-semibold text-[#1d1f2c] w-[4rem]">
                Actions
              </th>

              <th className="p-2 text-left text-sm font-semibold text-[#1d1f2c] w-[4rem] ">
                Toggle Active
              </th>

            </tr>
          </thead>
          <tbody>
            {roles.map((role, index) => (
              <tr
                key={index}
                className="border-b-2 border-gray-100 hover:bg-gray-50"
              >
                <td className="p-2 text-xs sm:text-sm text-gray-600">
                  {role.name}
                </td>
                <td className="p-2 text-xs sm:text-sm text-gray-600 overflow-hidden">
                  {role.isActive ? (
                    <div title="Active" className="rounded-full bg-green-400 h-5 w-5 truncate">
                    </div>
                  ) : (
                    <div title="InActive" className="rounded-full bg-red-600 h-5 w-5 truncate">
                    </div>
                  )}
                </td>

                {role.id !== 1 &&
                  <>
                    <td className="p-2 text-xs text-center sm:text-sm text-gray-600 w-[4rem] ">
                      <button
                        className=" text-primaryColor hover:text-[#0055a4ab] transition"
                        onClick={() => {
                          setSelectedRole(role);
                          handleEdit();
                        }}
                        aria-label="Edit role"
                      >
                        <AiOutlineEdit size={18} />
                      </button>
                    </td>
                    <td className="p-2 text-xs sm:text-sm text-gray-600 z-[40]">
                      <Switch
                        checked={!!role.isActive} // Default to role.isActive if exists
                        onChange={() => handleToggle(role.id)}
                        color="primary"
                      />
                    </td>
                  </>
                }
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="w-full flex justify-center items-center py-10 text-gray-500 text-sm">
          No roles found.
        </div>
      )
      }
      {
        isEditModalOpen && selectedRole.isActive === 1 && (
          <EditRoleModal
            isOpen={isEditModalOpen}
            role={selectedRole}
            fetchRoles={fetchRoles}
            onClose={() => {
              setIsEditModalOpen(false);
            }}
          />
        )
      }
    </div >
  );
};

export default RoleDetailsTable;