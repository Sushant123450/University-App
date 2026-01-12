import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "../utils/axiosInterceptor";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const fetchPages = async () => {
  const res = await axiosInstance.get("/auth/getAllSideBarMenuItems");
  return res.data;
};

const fetchActions = async () => {
  const res = await axiosInstance.get("/auth/getAllActions");
  return res.data;
};

const fetchRoleDetails = async (roleId) => {
  const res = await axiosInstance.get(`/auth/role/getRoleDetailsById/${roleId}`);
  return res.data;
};

const updateRoleFunc = async ({ roleId, roleData }) => {
  const response = await axiosInstance.put(`/auth/role/updateRole/${roleId}`, roleData);
  return response.data;
};

const EditRoleModal = ({ isOpen, role, onClose, fetchRoles }) => {
  const { id: roleId } = role;
  const [roleName, setRoleName] = useState("");
  const [selectedPages, setSelectedPages] = useState({});
  const [selectedActions, setSelectedActions] = useState({});

  const { data: pagesData = [], isLoading: pagesLoading } = useQuery({
    queryKey: ["pages"],
    queryFn: fetchPages,
  });

  const { data: actionsData = [], isLoading: actionsLoading } = useQuery({
    queryKey: ["actions"],
    queryFn: fetchActions,
  });

  const { data: roleDetails, isLoading: roleLoading, refetch } = useQuery({
    queryKey: ["roleDetails", roleId],
    queryFn: () => fetchRoleDetails(roleId),
    enabled: isOpen && !!roleId,
  });

  useEffect(() => {
    if (roleDetails) {
      setRoleName(roleDetails.role.name);
      const newSelectedPages = {};
      const newSelectedActions = {};

      roleDetails.permissions.forEach(permission => {
        newSelectedPages[permission.pageId] = true;
        newSelectedActions[permission.pageId] = new Set(permission.actions.map(a => a.id));
      });

      setSelectedPages(newSelectedPages);
      setSelectedActions(newSelectedActions);
    }
  }, [roleDetails]);

  // Update role mutation
  const { mutate: updateRole, status } = useMutation({
    mutationFn: updateRoleFunc,
    onSuccess: () => {
      toast.success("Role updated successfully");
      fetchRoles();
      onClose();
    },
    onError: (error) => {
      console.log(error.response.data);
      toast.error(error.response.data.message || "Error updating role");
    }
  });

  const DEFAULT_ACTION_ID = 1;

  // Helper functions (same as AddRoleModal)
  const allPagesSelected = pagesData.length > 0 &&
    pagesData.every(page => selectedPages[page.id]);

  const allActionsSelected = (pageId) => {
    const pageActions = selectedActions[pageId];
    if (!pageActions) return false;
    return actionsData.every(action =>
      action.id === DEFAULT_ACTION_ID || pageActions.has(action.id))
  };

  const toggleAllPages = (selectAll) => {
    if (selectAll) {
      const newSelectedPages = {};
      const newSelectedActions = {};
      pagesData.forEach(page => {
        newSelectedPages[page.id] = true;
        newSelectedActions[page.id] = new Set([DEFAULT_ACTION_ID]);
      });
      setSelectedPages(newSelectedPages);
      setSelectedActions(newSelectedActions);
    } else {
      setSelectedPages({});
      setSelectedActions({});
    }
  };

  const toggleAllActions = (pageId, selectAll) => {
    setSelectedActions(prev => {
      const updatedActions = { ...prev };
      if (selectAll) {
        const actionIds = actionsData
          .filter(action => action.id !== DEFAULT_ACTION_ID)
          .map(action => action.id);
        updatedActions[pageId] = new Set([DEFAULT_ACTION_ID, ...actionIds]);
      } else {
        updatedActions[pageId] = new Set([DEFAULT_ACTION_ID]);
      }
      return updatedActions;
    });
  };

  const togglePage = (pageId, isChecked) => {
    setSelectedPages(prev => ({ ...prev, [pageId]: isChecked }));
    setSelectedActions(prev => {
      const updatedActions = { ...prev };
      if (isChecked) {
        updatedActions[pageId] = new Set([DEFAULT_ACTION_ID]);
      } else {
        delete updatedActions[pageId];
      }
      return updatedActions;
    });
  };

  const toggleAction = (pageId, actionId) => {
    setSelectedActions(prev => {
      const existing = new Set(prev[pageId] || []);
      if (actionId === DEFAULT_ACTION_ID && existing.has(actionId)) return prev;
      if (existing.has(actionId)) existing.delete(actionId);
      else existing.add(actionId);
      return { ...prev, [pageId]: existing };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formattedData = {};
    Object.keys(selectedActions).forEach(pageId => {
      formattedData[pageId] = Array.from(selectedActions[pageId]);
    });

    if (Object.keys(formattedData).length === 0) {
      toast.error("Select atleast one page")
      return;
    }

    const roleData = {
      name: roleName,
      permissions: formattedData
    };
    console.log(roleData);

    updateRole({ roleId, roleData });
  };

  if (pagesLoading || actionsLoading || roleLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-6 min-w-[500px]">
          <div>Loading role data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0  bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg  shadow-xl overflow-auto w-[80%] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4">Edit Role: {roleDetails?.role?.name}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role Name
            </label>
            <input
              type="text"
              placeholder="Enter Role Name"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700">
                Allowed Pages & Actions
              </label>
              <button
                type="button"
                onClick={() => toggleAllPages(!allPagesSelected)}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                {allPagesSelected ? "Deselect All" : "Select All"}
              </button>
            </div>

            <div className="max-h-[90vh] overflow-x-auto">
              {pagesData.map((page) => (
                <div key={page.id} className="border rounded p-3 mb-2">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`page-${page.id}`}
                      checked={selectedPages[page.id] || false}
                      onChange={(e) => togglePage(page.id, e.target.checked)}
                      className="form-checkbox mr-2 h-4 w-4 accent-black"
                    />
                    <label
                      htmlFor={`page-${page.id}`}
                      className="text-lg font-medium"
                    >
                      {`${page.path.replace(/^\//, "")
                        .replace(/-/g, " ")
                        .replace(/\b\w/g, (char) => char.toUpperCase())} `}
                    </label>
                  </div>

                  {selectedPages[page.id] && (
                    <div className="ml-2 mt-2">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-md text-gray-500">Actions:</span>
                        <button
                          type="button"
                          onClick={() => toggleAllActions(page.id, !allActionsSelected(page.id))}
                          className="text-xs text-blue-600 hover:text-blue-800"
                        >
                          {allActionsSelected(page.id) ? "Deselect All" : "Select All"}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-2 gap-y-3">
                        {actionsData.map((action) => (
                          <div key={`${page.id}-${action.id}`} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={
                                selectedActions[page.id]?.has(action.id) || false
                              }
                              id={`${page.id}-${action.id}`}
                              onChange={() => toggleAction(page.id, action.id)}
                              className="mr-2 h-4 w-4 accent-white"
                              disabled={action.id === DEFAULT_ACTION_ID}
                            />
                            <label htmlFor={`${page.id}-${action.id}`} className={`text-md truncate capitalize ${action.id === DEFAULT_ACTION_ID ? 'font-semibold text-blue-600' : ''}`}>
                              {action.name.replace("_", " ")}
                              {action.id === DEFAULT_ACTION_ID && " (Default)"}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded"
              disabled={status === "pending"}
            >
              {status === "pending" ? "Saving..." : "Save Changes"}
            </button>

          </div>
        </form>
      </div>

    </div>
  );
};

export default EditRoleModal;