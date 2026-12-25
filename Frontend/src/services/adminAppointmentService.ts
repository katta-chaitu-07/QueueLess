
import api from "./api";
import { getAllDepartments } from "./departmentService";

export type AppointmentStatus =
    | "PENDING"
    | "CONFIRMED"
    | "REJECTED"
    | "COMPLETED"
    | "CANCELLED";

export interface Appointment {
    id: number;
    studentPin: string;
    studentName: string;
    departmentId: number;
    departmentName: string;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
    status: AppointmentStatus;
    createdAt: string;
}

interface AppointmentApiResponse {
    appointmentId: number;
    studentCollegePin: string;
    studentName: string;
    departmentId: number;
    departmentName: string;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
    status: AppointmentStatus;
    createdAt: string;
}

const mapAppointment = (
    data: AppointmentApiResponse
): Appointment => ({
    id: data.appointmentId,
    studentPin: data.studentCollegePin,
    studentName: data.studentName,
    departmentId: data.departmentId,
    departmentName: data.departmentName,
    appointmentDate: data.appointmentDate,
    appointmentTime: data.appointmentTime,
    reason: data.reason,
    status: data.status,
    createdAt: data.createdAt,
});

export const getAllAppointments = async (): Promise<Appointment[]> => {
    const departments = await getAllDepartments();

    const appointmentLists = await Promise.all(
        departments.map(async (department) => {
            const response = await api.get<AppointmentApiResponse[]>(
                `/appointments/department/${department.departmentId}`
            );

            return response.data.map(mapAppointment);
        })
    );

    return appointmentLists.flat();
};

export const updateAppointmentStatus = async (
    appointmentId: number,
    status: AppointmentStatus
): Promise<Appointment> => {
    const response = await api.patch<AppointmentApiResponse>(
        `/appointments/${appointmentId}/status`,
        null,
        {
            params: { status },
        }
    );

    return mapAppointment(response.data);
};
