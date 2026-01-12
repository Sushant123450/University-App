import { jwtDecode } from "jwt-decode";
import axios from 'axios';
import { apiUrl } from '../helper/global';

export const getToken = async () => {
  try {
    const response = await axios.get(`${apiUrl}/token/get`);
    
    return response.data.access_token;
  } catch (error) {
    console.error('Error fetching token:', error);
    throw error;
  }
};

export const getUserToken = () => {
    const token = sessionStorage.getItem("usertoken");
    if (!token) return [];
    const decodedToken = jwtDecode(token);
    return decodedToken || [];
};

