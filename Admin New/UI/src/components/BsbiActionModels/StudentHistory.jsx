import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../../utils/axiosInterceptor";
import { IoClose } from "react-icons/io5";

const StudentHistory = ({ data, setActiveModal }) => {
    const sno = data?.sno;

    const fetchBsbiStudentHistory = async (sno) => {
        const response = await axiosInstance.get(
            `bsbi/students/getBsbiStudentHistory/${sno}`
        );
        return response.data.data;
    };

    const {
        data: studentHistory,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["bsbiStudentHistory", sno],
        queryFn: () => fetchBsbiStudentHistory(sno),
        enabled: !!sno,
    });

    return (
        <div className="fixed top-4 right-4 z-50 bg-white rounded-xl shadow-xl w-[90dvw] max-w-3xl p-6 border border-gray-200">
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-semibold">BSBI Student History</h1>
                <button
                    onClick={() => setActiveModal(null)}
                    className="text-gray-500 hover:text-gray-700"
                >
                    <IoClose className="w-5 h-5" />
                </button>
            </div>

            {/* Modal Content */}
            {isLoading ? (
                <p className="text-center text-gray-500">Loading Student history...</p>
            ) : isError ? (
                <p className="text-center text-red-500">
                    Error loading Student history. Please try again.
                </p>
            ) : studentHistory?.length > 0 ? (
                <div className="overflow-x-auto max-h-[60dvh] overflow-y-auto">
                    <table className="min-w-full border border-gray-200 rounded-xl overflow-hidden text-sm">
                        <thead>
                            <tr className="bg-gray-100 text-left text-gray-700">
                                {Object.keys(studentHistory[0]).map((key) => (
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
                            {studentHistory.map((item, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    {Object.keys(item).map((key) => (
                                        <td
                                            key={key}
                                            className="px-4 py-2 border max-w-[150px] whitespace-nowrap overflow-hidden text-ellipsis"
                                        >
                                            {item[key] == null || item[key] === "" ? "N/A" : item[key]}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-center text-gray-500 mt-2">No Student history found.</p>
            )}
        </div>
    );
};

export default StudentHistory;