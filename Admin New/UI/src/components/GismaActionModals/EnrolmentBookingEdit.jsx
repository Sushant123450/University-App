import React, { useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInterceptor";
import { useNavigate } from "react-router-dom";

const EnrolmentBookingEdit = ({ data, setActiveModal }) => {
    const navigate = useNavigate();
    const [appointmentStatus, setAppointmentStatus] = useState(
        data.appointmentStatus || ""
    );
    const [comment, setComment] = useState(data.comment || "");

    const handleSubmit = async (e) => {
        e.preventDefault();

        const updatedData = {
            id: data.id,
            serviceId: data.serviceId,
            itemId: data.itemId,
            appointmentStatus,
            comment,
        };

        try {
            const response = await axiosInstance.post(
                `gisma/appointments/update/status`,
                updatedData
            );


            toast.success(response.data.message);
            setActiveModal(null);
            navigate(0);
        } catch (error) {
            console.error("Error updating appointment:", error);

            alert("Failed to update appointment. Please try again.");
        }
    };

    return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Edit Appointment Status</h2>

            {/* Displaying sno and name */}
            <div className=" flex flex-row justify-around mb-4 py-1 border rounded bg-gray-50 text-sm text-gray-800 space-x-1">
                <div>
                    <span className="font-medium">Student Number:</span> {data.sno}
                </div>
                <div>
                    <span className="font-medium">Name:</span> {data.firstname || ""}{" "}
                    {data.surname || ""}
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Appointment Status
                    </label>
                    <select
                        value={appointmentStatus}
                        onChange={(e) => setAppointmentStatus(e.target.value)}
                        className="w-full border rounded px-3 py-2 text-sm"
                        required
                    >
                        <option value="">Select Status</option>
                        <option value="Completed">Completed</option>
                        <option value="No Show">No Show</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Comment
                    </label>
                    <textarea
                        required
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={4}
                        className="w-full border rounded px-3 py-2 text-sm resize-none"
                        placeholder="Enter your comment..."
                    />
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => setActiveModal(null)}
                        className="px-4 py-2 border rounded bg-gray-100 hover:bg-gray-200 text-sm"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                    >
                        Save
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EnrolmentBookingEdit;
