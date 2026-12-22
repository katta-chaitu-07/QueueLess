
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
    ShieldCheck
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function AdminDashboard() {
    const navigate = useNavigate();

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

                <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
                    <Activity size={17} />
                    System Administration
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
