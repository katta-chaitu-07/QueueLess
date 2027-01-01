
import api from "./api";

// Department response
export interface Department {
    departmentId: number;
    departmentName: string;
    description: string;
    active: boolean;
}

// Faculty response
export interface Faculty {
    collegePin: string;
    fullName: string;
    departmentId: number;
}

// Appointment response
export interface Appointment {
    appointmentId: number;
    studentCollegePin: string;
    studentName: string;
    departmentId: number;
    departmentName: string;
    facultyPin?: string;
    facultyName?: string;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
    status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
    createdAt: string;
}

// Appointment creation request
export interface CreateAppointmentRequest {
    departmentId: number;
    facultyPin: string;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
}

// Fetch active departments
export const getDepartments = async (): Promise<Department[]> => {
    const response = await api.get<Department[]>("/departments");
    return response.data.filter((department) => department.active);
};

// Fetch faculty members by department
export const getFacultyByDepartment = async (
    departmentId: number
): Promise<Faculty[]> => {
    const response = await api.get<Faculty[]>(
        `/users/department/${departmentId}/faculty`
    );
    return response.data;
};

// Fetch logged-in student's appointments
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
