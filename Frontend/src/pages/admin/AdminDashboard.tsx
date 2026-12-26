
import { useEffect, useState } from "react";

import {
    Users,
    GraduationCap,
    Building2,
    Layers,
    ClipboardList,
    CalendarDays,
    Settings,
    Activity,
    ArrowRight,
    ShieldCheck,
    Bell,
    Check,
    CheckCheck,
    X
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
    getMyNotifications,
    getUnreadNotifications,
    markNotificationAsRead,
    type Notification
} from "../../services/notificationService";

function AdminDashboard() {
    const navigate = useNavigate();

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
                    read: true
                }))
            );

            setUnreadCount(0);
        } catch (error) {
            console.error("Failed to mark all notifications as read:", error);
            await fetchNotifications();
        }
    };

    const stats = [
        {
            title: "Total Students",
            value: "--",
            icon: <GraduationCap size={24} />,
            color: "bg-blue-50 text-blue-600"
        },
        {
            title: "Faculty Members",
            value: "--",
            icon: <Users size={24} />,
            color: "bg-purple-50 text-purple-600"
        },
        {
            title: "Departments",
            value: "--",
            icon: <Building2 size={24} />,
            color: "bg-orange-50 text-orange-600"
        },
        {
            title: "Active Queues",
            value: "--",
            icon: <Layers size={24} />,
            color: "bg-green-50 text-green-600"
        }
    ];

    const managementSections = [
        {
            title: "Faculty Management",
            description: "Create faculty accounts and assign departments.",
            icon: <Users size={23} />,
            path: "/admin/faculty",
            color: "bg-purple-50 text-purple-600"
        },
        {
            title: "Student Management",
            description: "View and manage registered students.",
            icon: <GraduationCap size={23} />,
            path: "/admin/students",
            color: "bg-blue-50 text-blue-600"
        },
        {
            title: "Department Management",
            description: "Manage departments and their information.",
            icon: <Building2 size={23} />,
            path: "/admin/departments",
            color: "bg-orange-50 text-orange-600"
        },
        {
            title: "Queue Management",
            description: "Manage queues across departments.",
            icon: <Layers size={23} />,
            path: "/admin/queues",
            color: "bg-green-50 text-green-600"
        },
        {
            title: "Appointment Management",
            description: "Monitor student appointments.",
            icon: <CalendarDays size={23} />,
            path: "/admin/appointments",
            color: "bg-pink-50 text-pink-600"
        },
        {
            title: "Student Requests",
            description: "Monitor administrative service requests.",
            icon: <ClipboardList size={23} />,
            path: "/admin/requests",
            color: "bg-indigo-50 text-indigo-600"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-100">

            {/* HEADER */}
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 lg:px-10">

                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-700 p-3 text-white">
                        <ShieldCheck size={25} />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold text-slate-800">
                            QueueLess Admin
                        </h1>

                        <p className="text-sm text-slate-500">
                            Administration Dashboard
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">

                    {/* Notifications */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={handleNotificationClick}
                            className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
                            aria-label="Notifications"
                        >
                            <Bell size={21} />

                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                    {unreadCount > 99 ? "99+" : unreadCount}
                                </span>
                            )}
                        </button>

                        {/* Notification Dropdown */}
                        {isNotificationOpen && (
                            <div className="absolute right-0 z-50 mt-4 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">

                                {/* Dropdown Header */}
                                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">

                                    <div>
                                        <h3 className="font-semibold text-slate-800">
                                            Notifications
                                        </h3>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {unreadCount} unread notifications
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">

                                        {unreadCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleMarkAllAsRead}
                                                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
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
                                                className="mx-auto mb-3 text-slate-300"
                                            />

                                            <p className="text-sm font-medium text-slate-700">
                                                No notifications yet
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                You're all caught up!
                                            </p>

                                        </div>
                                    ) : (
                                        notifications.map((notification) => (
                                            <div
                                                key={notification.notificationId}
                                                className={`border-b border-slate-100 p-4 transition hover:bg-slate-50 ${
                                                    !notification.read
                                                        ? "bg-blue-50/50"
                                                        : ""
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">

                                                    <div className="mt-1">
                                                        {!notification.read ? (
                                                            <span className="block h-2 w-2 rounded-full bg-blue-600" />
                                                        ) : (
                                                            <Check
                                                                size={15}
                                                                className="text-green-600"
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">

                                                        <p className="text-sm font-semibold text-slate-800">
                                                            {notification.title}
                                                        </p>

                                                        <p className="mt-1 break-words text-sm text-slate-600">
                                                            {notification.message}
                                                        </p>

                                                        <p className="mt-2 text-xs text-slate-400">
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
                                                                className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-800"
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

                    {/* System Administration Badge */}
                    <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
                        <Activity size={17} />
                        System Administration
                    </div>

                </div>

            </header>

            <main className="space-y-8 p-5 sm:p-7 lg:p-10">

                {/* WELCOME */}
                <section>
                    <h2 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                        Welcome, Administrator
                    </h2>

                    <p className="mt-2 text-slate-500">
                        Manage users, departments, queues and university services.
                    </p>
                </section>

                {/* STATISTICS */}
                <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-sm text-slate-500">
                                        {stat.title}
                                    </p>

                                    <h3 className="mt-2 text-3xl font-bold text-slate-800">
                                        {stat.value}
                                    </h3>
                                </div>

                                <div className={`rounded-xl p-3 ${stat.color}`}>
                                    {stat.icon}
                                </div>

                            </div>
                        </div>
                    ))}

                </section>

                {/* MANAGEMENT SECTIONS */}
                <section>

                    <div className="mb-5">
                        <h2 className="text-xl font-bold text-slate-800">
                            Management
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Select a section to manage QueueLess.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

                        {managementSections.map((section) => (
                            <button
                                key={section.title}
                                onClick={() => navigate(section.path)}
                                className="group rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
                            >

                                <div className="mb-5 flex items-center justify-between">

                                    <div className={`rounded-xl p-3 ${section.color}`}>
                                        {section.icon}
                                    </div>

                                    <ArrowRight
                                        size={20}
                                        className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                                    />

                                </div>

                                <h3 className="text-lg font-bold text-slate-800">
                                    {section.title}
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    {section.description}
                                </p>

                            </button>
                        ))}

                    </div>

                </section>

                {/* SYSTEM INFORMATION */}
                <section className="rounded-xl border border-blue-100 bg-blue-50 p-6">

                    <div className="flex items-start gap-4">

                        <div className="rounded-lg bg-white p-3 text-blue-700">
                            <Settings size={23} />
                        </div>

                        <div>
                            <h3 className="font-bold text-slate-800">
                                System Administration
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Use this dashboard to manage the QueueLess platform.
                                Statistics and management operations will display live
                                information once their backend services are connected.
                            </p>
                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default AdminDashboard;
