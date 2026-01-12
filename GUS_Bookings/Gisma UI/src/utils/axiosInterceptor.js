import axios from 'axios';
export const apiURL = import.meta.env.VITE_API_URL;

const axiosInstance = axios.create({
  baseURL: apiURL,
  timeout: 30000,  
});

axiosInstance.interceptors.request.use(
  (config) => {
    const UserToken = sessionStorage.getItem('usertoken'); 

    if (UserToken) {
      config.headers['Authorization'] = `Bearer ${UserToken}`;
    }

    return config;  
  },
  (error) => {
    return Promise.reject(error);  
  }
);

axiosInstance.interceptors.request.use(
  (config) => {
      
    return config;  
  },
  (error) => {
    return Promise.reject(error);  
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;  
  },
);

export default axiosInstance; 

