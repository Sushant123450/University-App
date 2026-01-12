import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInterceptor";

export const getPermissions = async (path) => {
    try {
      const response = await axiosInstance.get(`/permissions?path=${path}`);
  
      if (response.status === 200) {
        return response.data;
      }
    } catch (error) {
      if (error.response) {
        const status = error.response.status;
        if (status === 401) {
          toast.error("Access Denied");
          return { error: "Access Denied" };
        } else {
          return [];
        }
      } else if (error.request) {
        toast.error("Network error, please check your connection.");
        return { error: "Network error" };
      } else {
        console.error(error.message);
        toast.error("An unexpected error occurred, please try again.");
        return { error: "Unexpected error" };
      }
    }
  };