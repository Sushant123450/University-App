import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInterceptor";

export const getSuitabilityStudents = async (university, body) => {
    try {
        const response = await axiosInstance.post(`/${university}/suitability-students`,
            body
        );
        if (response.status === 200) {
            return response.data;
        }
    } catch (error) {
        if (error.response) {
            const status = error.response.status;
            if (status === 401) {
                toast.error("Access Denied");
                return { error: "Access Denied" };
            }
            else if (status === 404) {
                return [];
            }
            else {
                toast.error("Something went wrong, please try again later.");
                return { error: "Something went wrong" };
            }
        } else if (error.request) {
            return { error: "Network error" };
        } else {
            console.error(error.message);
            return { error: "Unexpected error" };
        }
    }
};