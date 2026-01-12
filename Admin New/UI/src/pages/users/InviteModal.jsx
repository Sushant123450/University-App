import React, { useState, useEffect, useRef } from 'react';
import CustomSelect from '../../components/customSelect';
import { getWorkspaceRole } from '../../services/workspaceService';
import { getOrgId, getUserId } from '../../utils/decryptToken';
import { useWorkspace } from '../../context/workspaceContext';
import { inviteUserService } from '../../services/userService';
import { encryptText } from '../../utils/AESencryption';

const InviteModal = ({ isOpen, onClose, onSuccess }) => {
  const { currentWorkspaceId } = useWorkspace();
  const [loading, setLoading] = useState(false);

  const [invite, setInvite] = useState({
    email: '',
    org_id: getOrgId(),
    workspace_id: currentWorkspaceId,
    workspace_role: '',
    created_by: getUserId(),
  });

  const [roles, setRoles] = useState([]);
  const hasFetchedRoles = useRef(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInvite((prevInvite) => ({
      ...prevInvite,
      [name]: value,
    }));
  };

  const handleClose = (e) => {
   setInvite ({
      email: '',
      org_id: getOrgId(),
      workspace_id: currentWorkspaceId,
      workspace_role: '',
      created_by: getUserId(),
    });
    onClose();
  };


  const handleSelectChange = (selectedOption) => {
    setInvite((prevInvite) => ({
      ...prevInvite,
      workspace_role: selectedOption ? selectedOption.workspace_role : null,
    }));
  };

  useEffect(() => {
    if (isOpen && !hasFetchedRoles.current) {
      const fetchRoles = async () => {
        try {
          const roles = await getWorkspaceRole();
          setRoles(roles);
          hasFetchedRoles.current = true;
        } catch (err) {
          console.error('Error fetching roles:', err);
        }
      };

      fetchRoles();
    }
  }, [isOpen]);


  const inviteUser = async () => {
    setLoading(true);
    const encryptedEmail = encryptText(invite.email);
    const inviteData = { ...invite, email: encryptedEmail };
      const result = await inviteUserService(inviteData);
      
      if (result) {
        setLoading(false);
        setInvite({});
        onSuccess();
      }
      else{
        setLoading(false);
        return;
      }
  };


  const handleSubmit = () => {

    inviteUser();

    
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg w-96 px-3 py-6 space-y-4">
        <div className="flex justify-between items-center border-b pb-4">
          <h2 className="text-xl font-semibold text-gray-700">Invite User</h2>
          <button onClick={handleClose} className="text-gray-500 hover:text-gray-700">
            &times;
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col">
            <label htmlFor="email" className="text-lg font-medium text-gray-600">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={invite.email}
              onChange={handleChange}
              placeholder="Enter email"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="role" className="text-lg font-medium text-gray-600">
              Role
            </label>
            <CustomSelect
              options={roles}
              value={roles.find((role) => role.workspace_role === invite.workspace_role) || null}
              onChange={handleSelectChange}
              placeholder="Select role"
            />
          </div>
        </div>

        <div className="flex justify-end items-center mt-6">
          <button
            onClick={handleSubmit}
            className={`px-6 py-2 text-white text-lg rounded-md transition duration-200 ease-in-out ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-primaryColor  hover:bg-stroke'
              }`}
            disabled={loading}
          >
            {loading ? 'Inviting...' : 'Invite'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InviteModal;
