import React, { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../../utils/axiosInterceptor";
import { IoClose } from "react-icons/io5";

const EnrolmentBookingHistoryPage = ({ data, setActiveModal }) => {
    const sno = data?.sno;

    const fetchEnrolmentBookingHistory = async (sno) => {
        const response = await axiosInstance.get(
            `gisma/enrolment-bookings/getEnrolmentBookingHistory/${sno}`
        );
        return response.data.data;
    };

    const {
        data: appointmentHistory,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["EnrolmentBookingHistory", sno],
        queryFn: () => fetchEnrolmentBookingHistory(sno),
        enabled: !!data.sno,
    });


    if (isLoading) return <p>Loading EnrolmentBooking history...</p>;
    if (isError) return <p>Error: {error.message}</p>;

    return (
        <div className="fixed top-4 right-4 z-50 bg-white rounded-xl shadow-xl w-[90vw] max-w-3xl p-6 border border-gray-200">
            {/* Close Button */}
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-semibold">Appointment History</h1>
                <button
                    onClick={() => setActiveModal(null)}
                    className="text-gray-500 hover:text-gray-700"
                >
                    <IoClose className="w-5 h-5" />
                </button>
            </div>

            {appointmentHistory?.length > 0 ? (
                <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
                    <table className="min-w-full border border-gray-200 rounded-xl overflow-hidden text-sm">
                        <thead>
                            <tr className="bg-gray-100 text-left text-gray-700">
                                {Object.keys(appointmentHistory[0]).map((key) => (
                                    <th
                                        key={key}
                                        className="px-4 py-2 border capitalize truncate"
                                    >
                                        {key.replace(/([A-Z])/g, " $1")}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {appointmentHistory.map((item, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    {Object.keys(item).map((key) => (
                                        <td
                                            key={key}
                                            className="px-4 py-2 border max-w-[150px] whitespace-nowrap overflow-hidden text-ellipsis"
                                        >
                                            {item[key] ?? "N/A"}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-gray-500 mt-2">No appointment history found.</p>
            )}
        </div>
    );
};

export default EnrolmentBookingHistoryPage;
