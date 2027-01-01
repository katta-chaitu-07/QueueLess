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

// Get all queues
export const getQueues = async (): Promise<Queue[]> => {
  const response = await api.get<Queue[]>("/queues");
  return response.data;
};

// Get waiting ticket count for a queue
export const getWaitingCount = async (
  queueId: number
): Promise<number> => {
  const response = await api.get<number>(
    `/queue-tickets/queue/${queueId}/waiting-count`
  );

  return response.data;
};

// Join a queue
export const joinQueue = async (
  queueId: number,
  collegePin: string
): Promise<QueueTicket> => {
  const response = await api.post<QueueTicket>(
    "/queue-tickets",
    null,
    {
      params: {
        queueId,
        collegePin,
      },
    }
  );

  return response.data;
};

// Get tickets belonging to the logged-in student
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

// Cancel a student's ticket
export const cancelMyTicket = async (
  ticketId: number
): Promise<QueueTicket> => {
  const response = await api.patch<QueueTicket>(
    `/queue-tickets/${ticketId}/cancel`
  );

  return response.data;
};