
import api from "./api";

// Notification response from Spring Boot
export interface Notification {
    notificationId: number;
    title: string;
    message: string;
    type: string;
    read: boolean;
    createdAt: string;
}

// Fetch all notifications of the logged-in user
export const getMyNotifications = async (): Promise<Notification[]> => {
    const response = await api.get<Notification[]>("/notifications");

    return response.data;
};

// Fetch unread notifications
export const getUnreadNotifications = async (): Promise<Notification[]> => {
    const response = await api.get<Notification[]>("/notifications/unread");

    return response.data;
};

// Mark a notification as read
export const markNotificationAsRead = async (
    notificationId: number
): Promise<Notification> => {
    const response = await api.put<Notification>(
        `/notifications/${notificationId}/read`
    );

    return response.data;
};
