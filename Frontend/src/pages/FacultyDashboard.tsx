
import { useNavigate } from "react-router-dom";
import { Users, Clock, CheckCircle, CalendarDays, ArrowRight } from "lucide-react";

import FacultySidebar from "../components/FacultySidebar";
import FacultyHeader from "../components/FacultyHeader";

function FacultyDashboard() {
    const navigate = useNavigate();

    return (
        <div className="flex min-h-screen bg-gray-100">
            <FacultySidebar />

            <div className="flex-1 min-w-0">
                <FacultyHeader />

                <main className="p-6">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-800">
                            Faculty Dashboard
                        </h1>
                        <p className="mt-2 text-gray-500">
                            Manage your queues and student appointments.
                        </p>
                    </div>

                    {/* Statistics */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Total Students"
                            value="--"
                            icon={<Users size={24} />}
                        />
                        <StatCard
                            title="Waiting Students"
                            value="--"
                            icon={<Clock size={24} />}
                        />
                        <StatCard
                            title="Completed Today"
                            value="--"
                            icon={<CheckCircle size={24} />}
                        />
                        <StatCard
                            title="Appointments"
                            value="--"
                            icon={<CalendarDays size={24} />}
                        />
                    </div>

                    {/* Quick Actions */}
                    <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-semibold text-gray-800">
                            Quick Actions
                        </h2>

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
                        </div>
                    </section>

                    {/* Information */}
                    <section className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-6">
                        <h2 className="font-semibold text-blue-900">
                            Welcome to QueueLess
                        </h2>
                        <p className="mt-2 text-sm text-blue-800">
                            Use the dashboard to manage student queues and
                            provide a smoother campus service experience.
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
    icon: React.ReactNode;
}

function StatCard({ title, value, icon }: StatCardProps) {
    return (
        <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>
                    <h3 className="mt-2 text-2xl font-bold text-gray-800">
                        {value}
                    </h3>
                </div>

                <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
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

function ActionCard({ title, description, onClick }: ActionCardProps) {
    return (
        <button
            onClick={onClick}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 p-5 text-left transition hover:border-blue-400 hover:bg-blue-50"
        >
            <div>
                <h3 className="font-semibold text-gray-800">{title}</h3>
                <p className="mt-2 text-sm text-gray-500">{description}</p>
            </div>

            <ArrowRight className="ml-4 shrink-0 text-blue-600" size={20} />
        </button>
    );
}

export default FacultyDashboard;
