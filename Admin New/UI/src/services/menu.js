import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInterceptor";

export const getMenuItems = async () => {
  try {
    const response = await axiosInstance.get("/menu/items");

    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        // toast.error("Access Denied");
        return { error: "Access Denied" };
      } else {
        toast.error("Something went wrong, please try again later.");
        return { error: "Something went wrong" };
      }
    } else if (error.request) {
      toast.error("Network error, please check your connection.");
      return { error: "Network error" };
    } else {
      toast.error("An unexpected error occurred, please try again.");
      return { error: "Unexpected error" };
    }
  }
};