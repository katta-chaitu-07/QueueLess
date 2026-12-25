
import api from "./api";

export interface Faculty {
    facultyId: string;
    fullName: string;
    email: string;
    phone: string | null;
    departmentId: number;
    departmentName: string;
    active: boolean;
}

export interface CreateFacultyRequest {
    collegePin: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    departmentId: number;
}

export interface UpdateFacultyRequest {
    fullName: string;
    email: string;
    phoneNumber: string;
    departmentId: number;
}

export const getAllFaculty = async (): Promise<Faculty[]> => {
    const response = await api.get<Faculty[]>("/faculty");
    return response.data;
};

export const createFaculty = async (
    request: CreateFacultyRequest
): Promise<void> => {
    await api.post("/auth/faculty", request);
};

export const updateFaculty = async (
    facultyId: string,
    request: UpdateFacultyRequest
): Promise<Faculty> => {
    const response = await api.put<Faculty>(
        `/faculty/${facultyId}`,
        request
    );
    return response.data;
};

export const updateFacultyStatus = async (
    facultyId: string,
    active: boolean
): Promise<Faculty> => {
    const response = await api.patch<Faculty>(
        `/faculty/${facultyId}/status`,
        { active }
    );
    return response.data;
};
