
import api from "./api";

export interface Department {
    departmentId: number;
    departmentName: string;
    description: string | null;
    active: boolean;
}

export interface CreateDepartmentRequest {
    departmentName: string;
    description: string;
}

export const getAllDepartments = async (): Promise<Department[]> => {
    const response = await api.get<Department[]>("/departments");
    return response.data;
};

export const createDepartment = async (
    department: CreateDepartmentRequest
): Promise<Department> => {
    const response = await api.post<Department>(
        "/departments",
        department
    );
    return response.data;
};

export const updateDepartment = async (
    id: number,
    department: CreateDepartmentRequest
): Promise<Department> => {
    const response = await api.put<Department>(
        `/departments/${id}`,
        department
    );
    return response.data;
};

export const deleteDepartment = async (id: number): Promise<void> => {
    await api.delete(`/departments/${id}`);
};
