
import api from "./api";

// Department response from Spring Boot
export interface Department {
    departmentId: number;
    departmentName: string;
    description: string;
    active: boolean;
}

// Appointment response from Spring Boot
export interface Appointment {
    appointmentId: number;
    studentCollegePin: string;
    studentName: string;
    departmentId: number;
    departmentName: string;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
    status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
    createdAt: string;
}

// Request payload for creating an appointment
export interface CreateAppointmentRequest {
    departmentId: number;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
}

// Fetch active departments
export const getDepartments = async (): Promise<Department[]> => {
    const response = await api.get<Department[]>("/departments");

    return response.data.filter((department) => department.active);
};

// Fetch appointments belonging to logged-in student
export const getMyAppointments = async (): Promise<Appointment[]> => {
    const response = await api.get<Appointment[]>("/appointments/my");

    return response.data;
};

// Create appointment
export const createAppointment = async (
    appointment: CreateAppointmentRequest
): Promise<Appointment> => {
    const response = await api.post<Appointment>(
        "/appointments",
        appointment
    );

    return response.data;
};

// Cancel appointment
export const cancelAppointment = async (
    appointmentId: number
): Promise<Appointment> => {
    const response = await api.patch<Appointment>(
        `/appointments/${appointmentId}/cancel`
    );

    return response.data;
};
