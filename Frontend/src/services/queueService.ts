
import api from "./api";

export interface Queue {
  queueId: number;
  queueName: string;
  description: string;
  active: boolean;
  departmentId: number;
}

export interface QueueTicket {
  ticketId: number;
  ticketNumber: string;
  position: number;
  status: string;
  createdAt: string;
  queueId: number;
  queueName: string;
  collegePin: string;
}

// GET ALL QUEUES
export const getQueues = async (): Promise<Queue[]> => {
  const response = await api.get<Queue[]>("/queues");
  return response.data;
};

// GET WAITING COUNT
export const getWaitingCount = async (
  queueId: number
): Promise<number> => {
  const response = await api.get<number>(
    `/queue-tickets/queue/${queueId}/waiting-count`
  );
  return response.data;
};

// JOIN QUEUE
export const joinQueue = async (
  queueId: number,
  collegePin: string
): Promise<QueueTicket> => {
  const response = await api.post<QueueTicket>(
    "/queue-tickets",
    null,
    {
      params: { queueId, collegePin },
    }
  );

  return response.data;
};

// GET MY TICKETS
export const getMyTickets = async (): Promise<QueueTicket[]> => {
  const collegePin = localStorage.getItem("collegePin");

  if (!collegePin) {
    throw new Error("Student information not found. Please log in again.");
  }

  const response = await api.get<QueueTicket[]>(
    `/queue-tickets/student/${encodeURIComponent(collegePin)}`
  );

  return response.data;
};

// CANCEL MY TICKET
export const cancelMyTicket = async (
  ticketId: number
): Promise<QueueTicket> => {
  const response = await api.patch<QueueTicket>(
    `/queue-tickets/${ticketId}/cancel`
  );

  return response.data;
};
