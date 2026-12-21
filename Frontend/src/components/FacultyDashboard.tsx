
import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

import {
    Users,
    Clock,
    CalendarCheck,
    CheckCircle,
    ArrowRight,
    Ticket,
    UserCheck,
    Activity,
} from "lucide-react";

import FacultySidebar from "../components/FacultySidebar";
import FacultyHeader from "../components/FacultyHeader";

interface StatCardProps {
    title: string;
    value: string;
    description: string;
    icon: ReactNode;
}

function StatCard({
    title,
    value,
    description,
    icon,
}: StatCardProps) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {title}
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-slate-800">
                        {value}
                    </h2>
                </div>

                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    {icon}
                </div>
            </div>

            <p className="mt-4 text-sm text-slate-500">
                {description}
            </p>
        </div>
    );
}

interface QuickActionProps {
    title: string;
    description: string;
    icon: ReactNode;
    onClick: () => void;
}

function QuickAction({
    title,
    description,
    icon,
    onClick,
}: QuickActionProps) {
    return (
        <button
            onClick={onClick}
            className="group flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue-300 hover:shadow-md"
        >
            <div className="flex items-center gap-4">
                <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                    {icon}
                </div>

                <div>
                    <h3 className="font-semibold text-slate-800">
                        {title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        {description}
                    </p>
                </div>
            </div>

            <ArrowRight
                size={20}
                className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700"
            />
        </button>
    );
}

function FacultyDashboard() {
    const navigate = useNavigate();

    // Sample dashboard data.
    // We will connect these values to backend APIs later.
    const stats = [
        {
            title: "Students Served",
            value: "128",
            description: "Total students served",
            icon: <Users size={24} />,
        },
        {
            title: "Waiting Students",
            value: "12",
            description: "Students currently waiting",
            icon: <Clock size={24} />,
        },
        {
            title: "Appointments",
            value: "08",
            description: "Upcoming appointments",
            icon: <CalendarCheck size={24} />,
        },
        {
            title: "Completed",
            value: "24",
            description: "Tickets completed today",
            icon: <CheckCircle size={24} />,
        },
    ];

    const activities = [
        {
            title: "Student ticket completed",
            description: "A queue ticket was marked as completed.",
            time: "Recently",
            icon: <CheckCircle size={18} />,
        },
        {
            title: "New student joined the queue",
            description: "A student joined Student Services Queue.",
            time: "Recently",
            icon: <UserCheck size={18} />,
        },
        {
            title: "Appointment scheduled",
            description: "A new appointment request was submitted.",
            time: "Recently",
            icon: <CalendarCheck size={18} />,
        },
    ];

    return (
        <div className="flex min-h-screen bg-slate-100">

            {/* Sidebar */}
            <FacultySidebar />

            {/* Main Content */}
            <div className="min-w-0 flex-1">

                {/* Header */}
                <FacultyHeader />

                <main className="space-y-8 p-4 sm:p-6 lg:p-8">

                    {/* Page Heading */}
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                            Faculty Dashboard
                        </h1>

                        <p className="mt-2 text-sm text-slate-500 sm:text-base">
                            Manage your queues, students and appointments.
                        </p>
                    </div>

                    {/* Statistics */}
                    <section>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                            {stats.map((stat) => (
                                <StatCard
                                    key={stat.title}
                                    title={stat.title}
                                    value={stat.value}
                                    description={stat.description}
                                    icon={stat.icon}
                                />
                            ))}
                        </div>
                    </section>

                    {/* Queue Overview */}
                    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    Current Queue
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Overview of your active queue.
                                </p>
                            </div>

                            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                                Active
                            </span>
                        </div>

                        <div className="rounded-lg border border-slate-200 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                                        <Ticket size={24} />
                                    </div>

                                    <div>
                                        <h3 className="font-semibold text-slate-800">
                                            Student Services Queue
                                        </h3>

                                        <p className="text-sm text-slate-500">
                                            Administration Department
                                        </p>
                                    </div>
                                </div>

                                <span className="text-sm font-medium text-green-600">
                                    Queue Open
                                </span>
                            </div>

                            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

                                <div className="rounded-lg bg-blue-50 p-4">
                                    <p className="text-sm text-slate-600">
                                        Waiting
                                    </p>
                                    <h3 className="mt-2 text-2xl font-bold text-blue-700">
                                        12
                                    </h3>
                                </div>

                                <div className="rounded-lg bg-orange-50 p-4">
                                    <p className="text-sm text-slate-600">
                                        Currently Serving
                                    </p>
                                    <h3 className="mt-2 text-2xl font-bold text-orange-600">
                                        01
                                    </h3>
                                </div>

                                <div className="rounded-lg bg-green-50 p-4">
                                    <p className="text-sm text-slate-600">
                                        Completed Today
                                    </p>
                                    <h3 className="mt-2 text-2xl font-bold text-green-700">
                                        24
                                    </h3>
                                </div>

                            </div>

                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={() => navigate("/faculty/queue")}
                                    className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
                                >
                                    Manage Queue
                                    <ArrowRight size={17} />
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* Quick Actions */}
                    <section>
                        <div className="mb-5">
                            <h2 className="text-lg font-bold text-slate-800">
                                Quick Actions
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Frequently used faculty operations.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

                            <QuickAction
                                title="Manage Queue"
                                description="Call, skip and complete tickets."
                                icon={<Ticket size={23} />}
                                onClick={() => navigate("/faculty/queue")}
                            />

                            <QuickAction
                                title="Student Requests"
                                description="View and manage student requests."
                                icon={<Users size={23} />}
                                onClick={() => navigate("/faculty/requests")}
                            />

                            <QuickAction
                                title="Appointments"
                                description="Review upcoming appointments."
                                icon={<CalendarCheck size={23} />}
                                onClick={() => navigate("/faculty/appointments")}
                            />

                        </div>
                    </section>

                    {/* Recent Activity */}
                    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

                        <div className="mb-6 flex items-center gap-3">
                            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                                <Activity size={22} />
                            </div>

                            <div>
                                <h2 className="font-bold text-slate-800">
                                    Recent Activity
                                </h2>

                                <p className="text-sm text-slate-500">
                                    Latest queue and appointment activities.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            {activities.map((activity, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-4"
                                >
                                    <div className="rounded-full bg-slate-100 p-2 text-slate-600">
                                        {activity.icon}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-sm font-semibold text-slate-800">
                                            {activity.title}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {activity.description}
                                        </p>
                                    </div>

                                    <span className="whitespace-nowrap text-xs text-slate-400">
                                        {activity.time}
                                    </span>
                                </div>
                            ))}
                        </div>

                    </section>

                </main>
            </div>
        </div>
    );
}

export default FacultyDashboard;
