
import { useEffect, useState } from "react";

import {
    Bell,
    Search,
    UserRound,
    Check,
    CheckCheck,
    X,
} from "lucide-react";

import {
    getMyNotifications,
    getUnreadNotifications,
    markNotificationAsRead,
    type Notification,
} from "../services/notificationService";

function FacultyHeader() {
    const fullName = localStorage.getItem("fullName") || "Faculty";

    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch unread notification count
    const fetchUnreadCount = async () => {
        try {
            const unread = await getUnreadNotifications();
            setUnreadCount(unread.length);
        } catch (error) {
            console.error("Failed to fetch unread notifications:", error);
        }
    };

    // Fetch all notifications
    const fetchNotifications = async () => {
        try {
            setIsLoading(true);

            const data = await getMyNotifications();
            setNotifications(data);

            await fetchUnreadCount();
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Load unread count when component mounts
    useEffect(() => {
        fetchUnreadCount();
    }, []);

    // Toggle notification dropdown
    const handleNotificationClick = async () => {
        const shouldOpen = !isNotificationOpen;

        setIsNotificationOpen(shouldOpen);

        if (shouldOpen) {
            await fetchNotifications();
        }
    };

    // Mark individual notification as read
    const handleMarkAsRead = async (notificationId: number) => {
        try {
            const updatedNotification =
                await markNotificationAsRead(notificationId);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.notificationId === notificationId
                        ? updatedNotification
                        : notification
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));
        } catch (error) {
            console.error("Failed to mark notification as read:", error);
        }
    };

    // Mark all notifications as read
    const handleMarkAllAsRead = async () => {
        try {
            const unreadNotifications = notifications.filter(
                (notification) => !notification.read
            );

            for (const notification of unreadNotifications) {
                await markNotificationAsRead(notification.notificationId);
            }

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    read: true,
                }))
            );

            setUnreadCount(0);
        } catch (error) {
            console.error("Failed to mark all notifications as read:", error);
            await fetchNotifications();
        }
    };

    return (
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-30">

            {/* Left Section */}
            <div>
                <h2 className="text-xl font-bold text-slate-800">
                    Faculty Portal
                </h2>

                <p className="text-sm text-slate-500">
                    Manage your queues and student appointments
                </p>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-5">

                {/* Search */}
                <button
                    type="button"
                    className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition"
                    aria-label="Search"
                >
                    <Search size={20} />
                </button>

                {/* Notifications */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={handleNotificationClick}
                        className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition"
                        aria-label="Notifications"
                    >
                        <Bell size={20} />

                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Notification Dropdown */}
                    {isNotificationOpen && (
                        <div className="absolute right-0 mt-4 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">

                            {/* Dropdown Header */}
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                                <div>
                                    <h3 className="font-semibold text-slate-800">
                                        Notifications
                                    </h3>

                                    <p className="text-xs text-slate-500 mt-1">
                                        {unreadCount} unread notifications
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    {unreadCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={handleMarkAllAsRead}
                                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                        >
                                            <CheckCheck size={14} />
                                            Mark all read
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setIsNotificationOpen(false)}
                                        className="text-slate-400 hover:text-slate-700"
                                        aria-label="Close notifications"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Notification List */}
                            <div className="max-h-96 overflow-y-auto">

                                {isLoading ? (
                                    <div className="p-8 text-center text-sm text-slate-500">
                                        Loading notifications...
                                    </div>
                                ) : notifications.length === 0 ? (
                                    <div className="p-8 text-center">
                                        <Bell
                                            size={30}
                                            className="mx-auto text-slate-300 mb-3"
                                        />

                                        <p className="text-sm font-medium text-slate-700">
                                            No notifications yet
                                        </p>

                                        <p className="text-xs text-slate-400 mt-1">
                                            You're all caught up!
                                        </p>
                                    </div>
                                ) : (
                                    notifications.map((notification) => (
                                        <div
                                            key={notification.notificationId}
                                            className={`p-4 border-b border-slate-100 hover:bg-slate-50 transition ${
                                                !notification.read
                                                    ? "bg-blue-50/50"
                                                    : ""
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">

                                                <div className="mt-1">
                                                    {!notification.read ? (
                                                        <span className="block w-2 h-2 rounded-full bg-blue-600" />
                                                    ) : (
                                                        <Check
                                                            size={15}
                                                            className="text-green-600"
                                                        />
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {notification.title}
                                                    </p>

                                                    <p className="text-sm text-slate-600 mt-1 break-words">
                                                        {notification.message}
                                                    </p>

                                                    <p className="text-xs text-slate-400 mt-2">
                                                        {new Date(
                                                            notification.createdAt
                                                        ).toLocaleString()}
                                                    </p>

                                                    {!notification.read && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleMarkAsRead(
                                                                    notification.notificationId
                                                                )
                                                            }
                                                            className="text-xs text-blue-600 hover:text-blue-800 font-medium mt-2"
                                                        >
                                                            Mark as read
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}

                            </div>
                        </div>
                    )}
                </div>

                {/* Profile */}
                <div className="flex items-center gap-3 border-l border-slate-200 pl-5">

                    <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                        <UserRound size={21} />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-slate-800">
                            {fullName}
                        </p>

                        <p className="text-xs text-slate-500">
                            Faculty
                        </p>
                    </div>

                </div>

            </div>

        </header>
    );
}

export default FacultyHeader;
