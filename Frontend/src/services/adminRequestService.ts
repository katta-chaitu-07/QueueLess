
import api from "./api";

export interface ServiceRequest {
    requestId: number;
    studentPin: string;
    studentName: string;
    departmentId: number;
    departmentName: string;
    requestTitle: string;
    description: string;
    status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED";
    createdAt: string;
}

const getAllRequests = async (): Promise<ServiceRequest[]> => {
    const response = await api.get<ServiceRequest[]>("/requests");
    return response.data;
};

const updateRequestStatus = async (
    requestId: number,
    status: ServiceRequest["status"]
): Promise<ServiceRequest> => {
    const response = await api.patch<ServiceRequest>(
        `/requests/${requestId}/status`,
        null,
        {
            params: { status },
        }
    );

    return response.data;
};

const adminRequestService = {
    getAllRequests,
    updateRequestStatus,
};

export default adminRequestService;