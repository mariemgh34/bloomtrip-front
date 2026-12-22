
import axios from "axios";
import { BASE_URL } from "./constants";

const axiosinstance = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // Allow up to 60 seconds for image uploads
  headers: {
    "Content-Type": "application/json",
  },
});

axiosinstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("token");

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // Allow image uploads using FormData
    if (config.data instanceof FormData) {
      config.headers.delete?.("Content-Type");
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosinstance;
