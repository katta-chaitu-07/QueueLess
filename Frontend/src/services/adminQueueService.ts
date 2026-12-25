
import api from "./api";

export interface QueueResponse {
    queueId: number;
    queueName: string;
    description: string | null;
    active: boolean;
    departmentId: number;
}

export interface CreateQueueRequest {
    queueName: string;
    description: string;
    departmentId: number;
}

export const getAllQueues = async (): Promise<QueueResponse[]> => {
    const response = await api.get<QueueResponse[]>("/queues");
    return response.data;
};

export const createQueue = async (
    request: CreateQueueRequest
): Promise<QueueResponse> => {
    const response = await api.post<QueueResponse>("/queues", request);
    return response.data;
};

export const deleteQueue = async (id: number): Promise<void> => {
    await api.delete(`/queues/${id}`);
};
