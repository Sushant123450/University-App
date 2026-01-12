import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInterceptor";

export const InviteUser = async (email, fullName, roleId) => {


  try {
    const response = await axiosInstance.post("/auth/invite", {
      email,
      fullName,
      roleId
    });
    if (response.status === 200) {
      return response.data;
    }


  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        toast.error("Invalid credentials");
        return { error: "Invalid credentials" };
      } else if (status === 400) {
        toast.error(error.response.data.message || "Invalid credentials.");
        return { error: error.response.data.message || "Invalid credentials" };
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
export const loginUser = async (email, password) => {
  try {
    const response = await axiosInstance.post("/auth/login", {
      email,
      password,
    });

    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        toast.error("Email not verified.Please check your email");
        return { error: "Email not verified.Please check your email" };
      } else if (status === 400) {
        toast.error(error.response.data.message || "Invalid credentials.");
        return { error: error.response.data.message || "Invalid credentials" };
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

export const registerUserWithToken = async (email, password) => {
  try {
    const response = await axiosInstance.post("/auth/register", {
      email,
      password,
    });

    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        toast.error("Invalid credentials");
        return { error: "Invalid credentials" };
      } else if (status === 400) {
        toast.error(error.response.data.message || "Invalid credentials.");
        return { error: error.response.data.message || "Invalid credentials" };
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