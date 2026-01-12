import React, { useState } from 'react';
import { FaCopy } from 'react-icons/fa';

const GeneratedInvitationLinkModal = ({ isOpen, onClose, url }) => {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleClose = () => {
    onClose();
    setCopied(false);
  };

  const handleCopy = async () => {
    setLoading(true);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch (error) {
      console.error('Failed to copy URL:', error);
    }
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg w-96 px-3 py-6 space-y-4">
        <div className="flex justify-between items-center border-b pb-4">
          <h2 className="text-xl font-semibold text-gray-700">Invite Link</h2>
          <button onClick={handleClose} className="text-gray-500 hover:text-gray-700">
            &times;
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col">
            <label htmlFor="url" className="text-lg font-medium text-gray-600">
              URL
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                id="url"
                value={url}
                readOnly
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
              />
              <button
                onClick={handleCopy}
                disabled={loading}
                className={`px-2 py-2 text-lg border rounded-md text-primaryColor hover:text-gray-700 ${loading ? 'cursor-not-allowed' : 'cursor-pointer'} flex items-center gap-2`}
              >
                <FaCopy className="text-xl" />
                <span>{!copied?"Copy":'Copied'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end items-center mt-6">
          <button
            onClick={handleClose}
            className="px-6 py-2 text-white text-lg rounded-md bg-primaryColor "
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeneratedInvitationLinkModal;
