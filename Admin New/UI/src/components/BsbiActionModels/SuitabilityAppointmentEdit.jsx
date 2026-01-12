import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInterceptor";
import { useNavigate } from "react-router-dom";

const AppointmentEdit = ({ data, setActiveModal }) => {
    const navigate = useNavigate();
    const [appointmentStatus, setAppointmentStatus] = useState(
        data.appointmentStatus || ""
    );
    const [studentDeferralStatus, setStudentDeferralStatus] = useState({
        month: "",
        year: "",
    });
    const [comment, setComment] = useState(data.comment || "");

    useEffect(() => {
        if (data.studentDeferralStatus) {
            const parts = data.studentDeferralStatus.split(" ");
            const month = parts[parts.length - 2];
            const year = parts[parts.length - 1];
            setStudentDeferralStatus({ month, year });
        }
    }, []);


    const handleSubmit = async (e) => {
        e.preventDefault();

        const updatedData = {
            serviceId: data.serviceId,
            id: data.id,
            itemId: data.itemId,
            appointmentStatus,
            // studentDeferralStatus,
            comment,
        };

        try {
            const response = await axiosInstance.post(
                `bsbi/suitability-appointments/update/status`,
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
                    {/* <label className="block text-sm font-medium text-gray-700 mb-1">
                        Defferal Status
                    </label>
                    <div className="flex gap-4 mb-3">
                        <div className="flex-1">
                            <select
                                className="w-full border rounded px-3 py-2 text-sm"
                                value={studentDeferralStatus.month}
                                onChange={(e) => setStudentDeferralStatus({ ...studentDeferralStatus, month: e.target.value })}

                            >
                                <option value="">Select Month</option>
                                <option value="Jan">January</option>
                                <option value="Feb">February</option>
                                <option value="Mar">March</option>
                                <option value="Apr">April</option>
                                <option value="May">May</option>
                                <option value="Jun">June</option>
                                <option value="Jul">July</option>
                                <option value="Aug">August</option>
                                <option value="Sep">September</option>
                                <option value="Oct">October</option>
                                <option value="Nov">November</option>
                                <option value="Dec">December</option>
                            </select>
                        </div>

                        <div className="flex-1">
                            <select
                                className="w-full border rounded px-3 py-2 text-sm"
                                value={studentDeferralStatus.year}
                                onChange={(e) => setStudentDeferralStatus({ ...studentDeferralStatus, year: e.target.value })}

                            >
                                <option value="">Select Year</option>
                                {Array.from({ length: 5 }).map((_, i) => {
                                    const year = new Date().getFullYear() + i;
                                    return (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                    </div> */}

                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Appointment Status
                    </label>

                    <select
                        value={appointmentStatus}
                        onChange={(e) => setAppointmentStatus(e.target.value)}
                        className="w-full border rounded px-3 py-2 text-sm"

                    >
                        <option value="">Select Status</option>
                        <option value="Enrolled">Enrolled</option>
                        <option value="Completed">Completed</option>
                        <option value="No Show">No Show</option>
                        <option value="Enrolled, pending English assessment">Enrolled, pending English assessment</option>
                        <option value="Enrolled, pending Ex-ML and EA">Enrolled, pending Ex-ML and EA</option>
                        <option value="Enrolled, pending Ex-ML letter">Enrolled, pending Ex-ML letter</option>
                        <option value="Enrolled, pending legal status">Enrolled, pending legal status</option>
                        <option value="Enrolled. pending legal status and EA">Enrolled. pending legal status and EA</option>
                        <option value="Canceled">Canceled</option>
                        <option value="Duplicate">Duplicate</option>
                        <option value="Deferred after enrollment">Deferred after enrollment</option>
                        <option value="Withdrawn">Withdrawn</option>
                        <option value="Programme is cancelled">Programme is cancelled</option>

                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Comment
                    </label>
                    <textarea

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

export default AppointmentEdit;
