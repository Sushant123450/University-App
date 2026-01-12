import React, { useState, useEffect, useRef } from 'react';
import CustomSelect from '../../components/customSelect';
import { getOrgId, getUserId } from '../../utils/decryptToken';
import { useWorkspace } from '../../context/workspaceContext';
import { generateInviteLinkService, inviteUserService } from '../../services/userService';

const InviteLinkModal = ({ isOpen, onClose, onSuccess, setInviteLink }) => {
    const { currentWorkspaceId } = useWorkspace();
    const [loading, setLoading] = useState(false);

    const [invite, setInvite] = useState({
        org_id: getOrgId(),
        workspace_id: currentWorkspaceId,
        expires_at: "",
        usage_limit: "",
        created_by: getUserId(),
    });

    const expiry = [{
        id: '1',
        name: '1 Day',
    },
    {
        id: '7',
        name: '7 Days',
    },
    {
        id: '30',
        name: '30 Days',
    }
    ]

    const usageLimit = [{
        id: '10',
        name: '10',
    },
    {
        id: '50',
        name: '50',
    },
    {
        id: '100',
        name: '100',
    },
    {
        id: '200',
        name: '200',
    }
    ]

    const handleChange = (e) => {
        const { name, value } = e.target;
        setInvite((prevInvite) => ({
            ...prevInvite,
            [name]: value,
        }));
    };

    const handleClose = (e) => {
        setInvite({
            org_id: getOrgId(),
            workspace_id: currentWorkspaceId,
            expires_at: "",
            usage_limit: "",
            created_by: getUserId(),
        });
        onClose();
    };


    const handleSelectExpiry = (selectedOption) => {
        setInvite((prevInvite) => ({
            ...prevInvite,
            expires_at: selectedOption ? selectedOption.id : null,
        }));
    };

    const handleSelectUsage = (selectedOption) => {
        setInvite((prevInvite) => ({
            ...prevInvite,
            usage_limit: selectedOption ? selectedOption.id : null,
        }));
    };


    const GenerateInviteLink = async () => {
        setLoading(true);
        try{
        const result = await generateInviteLinkService(invite);
        
        if (result) {
            setInviteLink(result);
            setTimeout(() => {
                onSuccess();
              }, 500);
        }
        else {
            setLoading(false);
            return;
        }
    }catch (e) {
        console.error(e);
    }
    finally {
        setLoading(false);
    }
    };


    const handleSubmit = () => {
        GenerateInviteLink();
        
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg w-96 px-3 py-6 space-y-4">
                <div className="flex justify-between items-center border-b pb-4">
                    <h2 className="text-xl font-semibold text-gray-700">Generate Invite Link</h2>
                    <button onClick={handleClose} className="text-gray-500 hover:text-gray-700">
                        &times;
                    </button>
                </div>

                <div className="space-y-4">

                    <div className="flex flex-col">
                        <label htmlFor="expiry" className="text-lg font-medium text-gray-600">
                            Link Expiry
                        </label>
                        <CustomSelect
                            options={expiry}
                            onChange={handleSelectExpiry}
                            placeholder="Select Expiry Time"
                        />
                    </div>
                </div>

                <div className="space-y-4">

                    <div className="flex flex-col">
                        <label htmlFor="expiry" className="text-lg font-medium text-gray-600">
                            Usage Limit
                        </label>
                        <CustomSelect
                            options={usageLimit}
                            onChange={handleSelectUsage}
                            placeholder="Select Usage Limit"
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
                        {loading ? 'Generating Invite Link...' : 'Genertate Invite Link'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InviteLinkModal;
