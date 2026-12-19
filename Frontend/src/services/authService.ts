
import api from "./api";

// Registration request
export interface RegisterData {
    collegePin: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
    password: string;
}

// Registration response
export interface RegisterResponse {
    message: string;
}

// Login request
export interface LoginData {
    identifier: string;
    password: string;
}

// Login response
export interface LoginResponse {
    message: string;
    token: string;
    collegePin: string;
    fullName: string;
    role: string;
}

// Register student
export const registerUser = async (
    data: RegisterData
): Promise<RegisterResponse> => {

    const response = await api.post<RegisterResponse>(
        "/auth/register",
        data
    );

    return response.data;
};

// Login student
export const loginUser = async (
    data: LoginData
): Promise<LoginResponse> => {

    const response = await api.post<LoginResponse>(
        "/auth/login",
        data
    );

    return response.data;
};
