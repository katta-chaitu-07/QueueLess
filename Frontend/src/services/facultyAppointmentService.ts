
import api from "./api";

export interface FacultyAppointment {
    id: number;
    studentPin: string;
    studentName: string;
    departmentId: number;
    departmentName: string;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
    status: string;
    createdAt: string;
}

export const getDepartmentAppointments = async (
    departmentId: number
): Promise<FacultyAppointment[]> => {
    const response = await api.get<FacultyAppointment[]>(
        `/appointments/department/${departmentId}`
    );

    return response.data;
};

export const getDepartmentAppointmentsByStatus = async (
    departmentId: number,
    status: string
): Promise<FacultyAppointment[]> => {
    const response = await api.get<FacultyAppointment[]>(
        `/appointments/department/${departmentId}/status`,
        {
            params: { status }
        }
    );

    return response.data;
};

export const updateAppointmentStatus = async (
    appointmentId: number,
    status: string
): Promise<FacultyAppointment> => {
    const response = await api.patch<FacultyAppointment>(
        `/appointments/${appointmentId}/status`,
        null,
        {
            params: { status }
        }
    );

    return response.data;
};
