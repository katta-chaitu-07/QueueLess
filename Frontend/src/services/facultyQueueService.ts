
import api from "./api";

// Queue information
export interface QueueResponse {
    queueId: number;
    queueName: string;
    description: string;
    active: boolean;
    departmentId: number;
}

// Individual ticket information
export interface QueueTicketResponse {
    ticketId: number;
    ticketNumber: string;
    position: number;
    status: string;
    createdAt: string;
    queueId: number;
    queueName: string;
    collegePin: string;
}

// Queue statistics
export interface QueueSummaryResponse {
    queueId: number;
    waitingCount: number;
    servingCount: number;
    completedCount: number;
    skippedCount: number;
    cancelledCount: number;
    totalTickets: number;
}

// Get all queues
export const getAllQueues = async (): Promise<QueueResponse[]> => {
    const response = await api.get<QueueResponse[]>("/queues");
    return response.data;
};

// Get tickets belonging to a queue
export const getTicketsByQueue = async (
    queueId: number
): Promise<QueueTicketResponse[]> => {
    const response = await api.get<QueueTicketResponse[]>(
        `/queue-tickets/queue/${queueId}`
    );

    return response.data;
};

// Get queue summary
export const getQueueSummary = async (
    queueId: number
): Promise<QueueSummaryResponse> => {
    const response = await api.get<QueueSummaryResponse>(
        `/queue-tickets/queue/${queueId}/summary`
    );

    return response.data;
};

// Call next student
export const callNextStudent = async (
    queueId: number
): Promise<QueueTicketResponse> => {
    const response = await api.post<QueueTicketResponse>(
        `/queue-tickets/queue/${queueId}/call-next`
    );

    return response.data;
};

// Skip a ticket
export const skipTicket = async (
    ticketId: number
): Promise<QueueTicketResponse> => {
    const response = await api.patch<QueueTicketResponse>(
        `/queue-tickets/${ticketId}/skip`
    );

    return response.data;
};

// Update ticket status
export const updateTicketStatus = async (
    ticketId: number,
    status: string
): Promise<QueueTicketResponse> => {
    const response = await api.patch<QueueTicketResponse>(
        `/queue-tickets/${ticketId}/status`,
        null,
        {
            params: { status },
        }
    );

    return response.data;
};
