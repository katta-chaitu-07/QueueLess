
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import {
    Users,
    Clock,
    CheckCircle,
    CalendarDays,
    ArrowRight,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

import FacultySidebar from "../../components/FacultySidebar";
import FacultyHeader from "../../components/FacultyHeader";

import {
    getAllQueues,
    getTicketsByQueue,
    getQueueSummary,
    type QueueResponse,
    type QueueTicketResponse,
    type QueueSummaryResponse,
} from "../../services/facultyQueueService";

import {
    getDepartmentAppointments,
    type FacultyAppointment,
} from "../../services/facultyAppointmentService";

// Existing faculty department
const DEPARTMENT_ID = 2;

interface DashboardStats {
    totalStudents: number;
    waitingStudents: number;
    completedTickets: number;
    appointments: number;
}

function FacultyDashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState<DashboardStats>({
        totalStudents: 0,
        waitingStudents: 0,
        completedTickets: 0,
        appointments: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboardData = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            // Fetch queues and appointments together
            const [queueData, appointmentData] = await Promise.all([
                getAllQueues(),
                getDepartmentAppointments(DEPARTMENT_ID),
            ]);

            const activeQueues: QueueResponse[] = queueData.filter(
                (queue) => queue.active
            );

            // Fetch tickets and summaries for every active queue
            const queueResults = await Promise.all(
                activeQueues.map(async (queue) => {
                    const [tickets, summary] = await Promise.all([
                        getTicketsByQueue(queue.queueId),
                        getQueueSummary(queue.queueId),
                    ]);

                    return {
                        tickets,
                        summary,
                    };
                })
            );

            // Combine ticket data from all active queues
            const allTickets: QueueTicketResponse[] =
                queueResults.flatMap((result) => result.tickets);

            const allSummaries: QueueSummaryResponse[] =
                queueResults.map((result) => result.summary);

            // Count unique students across all queues
            const uniqueStudents = new Set(
                allTickets
                    .map((ticket) => ticket.collegePin)
                    .filter((pin) => Boolean(pin))
            );

            // Calculate dashboard statistics
            const totalWaiting = allSummaries.reduce(
                (total, summary) => total + summary.waitingCount,
                0
            );

            const totalCompleted = allSummaries.reduce(
                (total, summary) => total + summary.completedCount,
                0
            );

            setStats({
                totalStudents: uniqueStudents.size,
                waitingStudents: totalWaiting,
                completedTickets: totalCompleted,
                appointments: appointmentData.length,
            });

        } catch (err) {
            console.error("Failed to load faculty dashboard:", err);
            setError(
                "Unable to load dashboard information. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadDashboardData();
    }, [loadDashboardData]);

    const statCards = [
        {
            title: "Total Students",
            value: stats.totalStudents,
            icon: <Users size={24} />,
            color: "bg-blue-100 text-blue-700",
        },
        {
            title: "Waiting Students",
            value: stats.waitingStudents,
            icon: <Clock size={24} />,
            color: "bg-orange-100 text-orange-600",
        },
        {
            title: "Total Completed",
            value: stats.completedTickets,
            icon: <CheckCircle size={24} />,
            color: "bg-green-100 text-green-700",
        },
        {
            title: "Appointments",
            value: stats.appointments,
            icon: <CalendarDays size={24} />,
            color: "bg-purple-100 text-purple-700",
        },
    ];

    return (
        <div className="flex min-h-screen bg-slate-100">

            <FacultySidebar />

            <div className="min-w-0 flex-1">

                <FacultyHeader />

                <main className="space-y-7 p-4 sm:p-6 lg:p-8">

                    {/* Page Heading */}
                    <div className="flex flex-wrap items-center justify-between gap-4">

                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                                Faculty Dashboard
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Manage your queues and student appointments.
                            </p>
                        </div>

                        <button
                            onClick={() => void loadDashboardData()}
                            disabled={loading}
                            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <AlertCircle size={20} />
                            <p>{error}</p>
                        </div>
                    )}

                    {/* Statistics */}
                    <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                        {statCards.map((card) => (
                            <StatCard
                                key={card.title}
                                title={card.title}
                                value={
                                    loading
                                        ? "..."
                                        : card.value.toLocaleString()
                                }
                                icon={card.icon}
                                color={card.color}
                            />
                        ))}

                    </section>

                    {/* Quick Actions */}
                    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

                        <h2 className="text-xl font-semibold text-slate-800">
                            Quick Actions
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Quickly access your faculty operations.
                        </p>

                        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">

                            <ActionCard
                                title="Manage Queue"
                                description="View waiting students, call the next student and update ticket status."
                                onClick={() => navigate("/faculty/queue")}
                            />

                            <ActionCard
                                title="Manage Requests"
                                description="Review and manage student requests."
                                onClick={() => navigate("/faculty/requests")}
                            />

                            <ActionCard
                                title="Appointments"
                                description="View and manage student appointments."
                                onClick={() => navigate("/faculty/appointments")}
                            />

                            <ActionCard
                                title="My Profile"
                                description="View your faculty account information."
                                onClick={() => navigate("/faculty/profile")}
                            />

                        </div>

                    </section>

                    {/* Welcome Information */}
                    <section className="rounded-xl border border-blue-100 bg-blue-50 p-6">

                        <h2 className="font-semibold text-blue-900">
                            Welcome to QueueLess
                        </h2>

                        <p className="mt-2 text-sm text-blue-800">
                            Use your faculty dashboard to manage student
                            queues, process appointments and provide a
                            smoother campus service experience.
                        </p>

                    </section>

                </main>

            </div>

        </div>
    );
}

interface StatCardProps {
    title: string;
    value: string;
    icon: ReactNode;
    color: string;
}

function StatCard({
    title,
    value,
    icon,
    color,
}: StatCardProps) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

                <div>
                    <p className="text-sm text-slate-500">
                        {title}
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-slate-800">
                        {value}
                    </h3>
                </div>

                <div className={`rounded-xl p-3 ${color}`}>
                    {icon}
                </div>

            </div>

        </div>
    );
}

interface ActionCardProps {
    title: string;
    description: string;
    onClick: () => void;
}

function ActionCard({
    title,
    description,
    onClick,
}: ActionCardProps) {
    return (
        <button
            onClick={onClick}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-5 text-left transition hover:border-blue-400 hover:bg-blue-50"
        >

            <div>
                <h3 className="font-semibold text-slate-800">
                    {title}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                    {description}
                </p>
            </div>

            <ArrowRight
                className="ml-4 shrink-0 text-blue-600"
                size={20}
            />

        </button>
    );
}

export default FacultyDashboard;
