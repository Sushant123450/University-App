import React, { useState } from "react";
import { AiOutlineEdit } from "react-icons/ai";
import EditUserModal from "./EditUserModal";
import { getUserId } from "../utils/decryptToken";
import { hasPermission } from "../utils/checkPermission";

const UserDetailsTable = ({ users, fetchUsers, permissions }) => {
  console.log(permissions);

  const [IsEditModelopen, setIsEditModelopen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const handleEdit = () => {
    setIsEditModelopen(true);
  };

  return (
    <div className="w-full  max-h-[300px] overflow-y-auto rounded-md shadow-[0px_0px_4px_0px_rgba(0,0,0,0.25)] mb-4">
      {users.length > 0 ? (
        <table className="w-full text-left" >
          <thead className="sticky top-0 bg-gray-100">
            <tr className="bg-gray-100 h-10">
              <th className="p-2 text-left text-sm font-semibold text-[#1d1f2c]">
                Name
              </th>
              <th className="p-2 text-left text-sm font-semibold text-[#1d1f2c]">
                Email ID
              </th>
              <th className="p-2 text-left text-sm font-semibold text-[#1d1f2c]">
                Role
              </th>
              {hasPermission(permissions, 2)
                &&
                <th className="p-2 text-left text-sm font-semibold text-[#1d1f2c]">
                  Actions
                </th>
              }
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr
                key={index}
                className="border-b border-gray-100 hover:bg-gray-50 "
              >
                <td className="p-2 text-xs sm:text-sm text-gray-600">
                  {user.fullName}
                </td>
                <td className="p-2 text-xs sm:text-sm text-gray-600">
                  {user.email}
                </td>
                <td className="p-2 text-xs sm:text-sm text-gray-600">
                  {user.roleName}
                </td>
                {
                  hasPermission(permissions, 2)
                  &&
                  <td className="p-2 text-xs sm:text-sm text-gray-600">
                    {
                      (getUserId() !== user.id)
                      &&
                      <button
                        className="p-2 text-primaryColor hover:text-[#0055a4ab] transition"
                        onClick={() => {
                          setSelectedUser(user);
                          handleEdit();
                        }}
                        aria-label="Edit user"
                      >
                        <AiOutlineEdit size={18} />
                      </button>
                    }
                  </td>
                }
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="w-full flex justify-center items-center py-10 text-gray-500 text-sm">
          No users found.
        </div>
      )}

      {IsEditModelopen && selectedUser && (
        <EditUserModal
          isOpen={IsEditModelopen}
          user={selectedUser}
          fetchUsers={fetchUsers}
          onClose={() => {
            setIsEditModelopen(false);
          }}
        />
      )}
    </div>
  );
};
export default UserDetailsTable;
