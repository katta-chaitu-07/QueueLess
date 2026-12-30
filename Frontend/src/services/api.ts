
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080/api",
    timeout: 15000,
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach JWT to every authenticated API request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.set("Authorization", `Bearer ${token}`);
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle API responses and errors
api.interceptors.response.use(
    (response) => response,

    (error) => {
        console.error("API ERROR:", {
            status: error.response?.status,
            url: error.config?.url,
            response: error.response?.data,
        });

        return Promise.reject(error);
    }
);

export default api;
