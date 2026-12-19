
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080/api",
    timeout: 15000,
    headers: {
        "Content-Type": "application/json",
    },
});

// Request interceptor: attach JWT to API requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.set("Authorization", `Bearer ${token}`);
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor: handle expired or invalid JWT
api.interceptors.response.use(
    (response) => response,

    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || "";

        const isAuthRequest =
            requestUrl.includes("/auth/login") ||
            requestUrl.includes("/auth/register");

        if (status === 401 && !isAuthRequest) {
            localStorage.removeItem("token");
            localStorage.removeItem("collegePin");
            localStorage.removeItem("fullName");
            localStorage.removeItem("role");

            window.location.assign("/login");
        }

        return Promise.reject(error);
    }
);

export default api;
