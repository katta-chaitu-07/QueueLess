
import api from "./api";

export interface Student {
    collegePin: string;
    fullName: string;
    email: string;
    phone: string | null;
    active: boolean;
}

export const getAllStudents = async (): Promise<Student[]> => {
    const response = await api.get<Student[]>("/students");
    return response.data;
};
