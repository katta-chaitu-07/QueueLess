
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import {
    Clock,
    Users,
    Ticket,
    CalendarCheck,
    ArrowRight,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
    getMyTickets,
} from "../services/queueService";

import type {
    QueueTicket,
} from "../services/queueService";

import {
    getMyAppointments,
} from "../services/appointmentService";

import type {
    Appointment,
} from "../services/appointmentService";

interface StatCardProps {
    title: string;
    value: string;
    description: string;
    icon: ReactNode;
}

function StudentDashboard() {

    const navigate = useNavigate();

    const [tickets, setTickets] = useState<QueueTicket[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchDashboardData = async () => {

            try {

                setLoading(true);
                setError("");

                const [ticketData, appointmentData] =
                    await Promise.all([
                        getMyTickets(),
                        getMyAppointments(),
                    ]);

                setTickets(ticketData);
                setAppointments(appointmentData);

            } catch (err) {

                console.error(
                    "Failed to fetch dashboard data:",
                    err
                );

                setError(
                    "Unable to load dashboard data. Please try again."
                );

            } finally {

                setLoading(false);

            }
        };

        fetchDashboardData();

    }, []);

    const activeTickets = tickets.filter(
        (ticket) =>
            ticket.status === "WAITING" ||
            ticket.status === "SERVING"
    );

    const currentTicket = activeTickets[0];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingAppointments = appointments.filter(
        (appointment) => {

            const appointmentDate = new Date(
                `${appointment.appointmentDate}T00:00:00`
            );

            return (
                (
                    appointment.status === "PENDING" ||
                    appointment.status === "CONFIRMED"
                ) &&
                appointmentDate >= today
            );
        }
    );

    return (

        <div className="flex min-h-screen bg-slate-50">

            <div className="hidden lg:block">
                <Sidebar />
            </div>

            <main className="flex-1 min-w-0">

                <Header />

                <div className="p-4 sm:p-6 lg:p-8">

                    <div className="mb-8">

                        <h1 className="text-2xl font-bold text-gray-800">
                            Student Dashboard
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            Manage your queues and appointments in one place.
                        </p>

                    </div>

                    {/* Statistics */}

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                        <StatCard
                            title="Active Tickets"
                            value={
                                loading
                                    ? "..."
                                    : String(activeTickets.length)
                            }
                            description="Currently active"
                            icon={<Ticket size={22} />}
                        />

                        <StatCard
                            title="People Ahead"
                            value="—"
                            description="Not available yet"
                            icon={<Users size={22} />}
                        />

                        <StatCard
                            title="Estimated Wait"
                            value="—"
                            description="Not available yet"
                            icon={<Clock size={22} />}
                        />

                        <StatCard
                            title="Appointments"
                            value={
                                loading
                                    ? "..."
                                    : String(upcomingAppointments.length)
                            }
                            description="Upcoming appointments"
                            icon={<CalendarCheck size={22} />}
                        />

                    </div>

                    {error && (
                        <p className="mt-4 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">

                        {/* Active Queue */}

                        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 p-5 sm:p-6">

                            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">

                                <div>

                                    <h2 className="text-lg font-semibold text-gray-800">
                                        Your Active Queue
                                    </h2>

                                    <p className="text-sm text-gray-500 mt-1">
                                        Track your current queue status.
                                    </p>

                                </div>

                                {currentTicket && (
                                    <span
                                        className={`text-xs font-medium px-3 py-1 rounded-full ${
                                            currentTicket.status === "SERVING"
                                                ? "bg-blue-100 text-blue-700"
                                                : "bg-green-100 text-green-700"
                                        }`}
                                    >
                                        {currentTicket.status}
                                    </span>
                                )}

                            </div>

                            {loading ? (

                                <div className="text-center py-12 text-gray-500">
                                    Loading your active tickets...
                                </div>

                            ) : currentTicket ? (

                                <div className="bg-blue-50 rounded-xl p-4 sm:p-5">

                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">

                                        <div>

                                            <p className="text-sm text-gray-500">
                                                Queue Name
                                            </p>

                                            <h3 className="text-lg font-semibold text-gray-800 mt-1">
                                                {currentTicket.queueName}
                                            </h3>

                                        </div>

                                        <div className="sm:text-right">

                                            <p className="text-sm text-gray-500">
                                                Ticket Number
                                            </p>

                                            <h3 className="text-xl font-bold text-blue-700 mt-1">
                                                {currentTicket.ticketNumber}
                                            </h3>

                                        </div>

                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mt-8">

                                        <div className="bg-white rounded-lg p-4">

                                            <p className="text-sm text-gray-500">
                                                Your Position
                                            </p>

                                            <p className="text-2xl font-bold text-gray-800 mt-1">
                                                {currentTicket.position}
                                            </p>

                                        </div>

                                        <div className="bg-white rounded-lg p-4">

                                            <p className="text-sm text-gray-500">
                                                Ticket Status
                                            </p>

                                            <p className="text-lg font-bold text-gray-800 mt-2">
                                                {currentTicket.status}
                                            </p>

                                        </div>

                                    </div>

                                </div>

                            ) : (

                                <div className="text-center py-12 bg-gray-50 rounded-xl">

                                    <Ticket
                                        size={36}
                                        className="mx-auto text-gray-400 mb-3"
                                    />

                                    <h3 className="font-semibold text-gray-700">
                                        No Active Tickets
                                    </h3>

                                    <p className="text-sm text-gray-500 mt-1">
                                        You haven't joined any active queue.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate("/student/browse-queues")
                                        }
                                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                                    >
                                        Browse Queues
                                    </button>

                                </div>

                            )}

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/student/my-tickets")
                                }
                                className="flex items-center gap-2 text-blue-600 text-sm font-medium mt-5 hover:text-blue-800"
                            >
                                View Ticket Details
                                <ArrowRight size={16} />
                            </button>

                        </div>

                        {/* Quick Actions */}

                        <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6">

                            <h2 className="text-lg font-semibold text-gray-800">
                                Quick Actions
                            </h2>

                            <p className="text-sm text-gray-500 mt-1 mb-6">
                                Common student activities.
                            </p>

                            <div className="space-y-3">

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate("/student/browse-queues")
                                    }
                                    className="w-full flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition cursor-pointer"
                                >
                                    <span className="text-sm font-medium text-gray-700">
                                        Join a Queue
                                    </span>

                                    <ArrowRight size={17} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate("/student/appointments")
                                    }
                                    className="w-full flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition cursor-pointer"
                                >
                                    <span className="text-sm font-medium text-gray-700">
                                        Book Appointment
                                    </span>

                                    <ArrowRight size={17} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate("/student/my-tickets")
                                    }
                                    className="w-full flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition cursor-pointer"
                                >
                                    <span className="text-sm font-medium text-gray-700">
                                        View My Tickets
                                    </span>

                                    <ArrowRight size={17} />
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            </main>

        </div>
    );
}

function StatCard({
    title,
    value,
    description,
    icon,
}: StatCardProps) {

    return (

        <div className="bg-white border border-gray-200 rounded-xl p-5">

            <div className="flex items-center justify-between">

                <p className="text-sm text-gray-500">
                    {title}
                </p>

                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    {icon}
                </div>

            </div>

            <h2 className="text-2xl font-bold text-gray-800 mt-4">
                {value}
            </h2>

            <p className="text-xs text-gray-500 mt-1">
                {description}
            </p>

        </div>
    );
}

export default StudentDashboard;
