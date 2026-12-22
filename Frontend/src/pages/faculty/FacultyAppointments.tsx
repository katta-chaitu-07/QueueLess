
import { useCallback, useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    RefreshCw,
    CheckCircle,
    XCircle,
    Search,
    UserRound,
    FileText,
    AlertCircle
} from "lucide-react";

import FacultySidebar from "../../components/FacultySidebar";
import FacultyHeader from "../../components/FacultyHeader";

import {
    getDepartmentAppointments,
    updateAppointmentStatus,
    type FacultyAppointment
} from "../../services/facultyAppointmentService";

type AppointmentFilter =
    | "ALL"
    | "PENDING"
    | "CONFIRMED"
    | "REJECTED"
    | "COMPLETED"
    | "CANCELLED";

const DEPARTMENT_ID = 2;

function FacultyAppointments() {
    const [appointments, setAppointments] = useState<FacultyAppointment[]>([]);
    const [activeFilter, setActiveFilter] =
        useState<AppointmentFilter>("ALL");
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [error, setError] = useState("");

    const fetchAppointments = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getDepartmentAppointments(DEPARTMENT_ID);
            setAppointments(data);
        } catch (err) {
            console.error("Failed to fetch appointments:", err);
            setError("Unable to load appointments. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchAppointments();
    }, [fetchAppointments]);

    const handleStatusUpdate = async (
        appointmentId: number,
        status: string
    ) => {
        try {
            setUpdatingId(appointmentId);
            setError("");

            await updateAppointmentStatus(appointmentId, status);
            await fetchAppointments();
        } catch (err) {
            console.error("Failed to update appointment:", err);
            setError("Unable to update appointment status.");
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredAppointments = appointments.filter((appointment) => {
        const matchesStatus =
            activeFilter === "ALL" ||
            appointment.status === activeFilter;

        const search = searchTerm.toLowerCase();

        const matchesSearch =
            appointment.studentName?.toLowerCase().includes(search) ||
            appointment.studentPin?.toLowerCase().includes(search) ||
            appointment.departmentName?.toLowerCase().includes(search) ||
            appointment.reason?.toLowerCase().includes(search);

        return matchesStatus && matchesSearch;
    });

    const pendingCount = appointments.filter(
        (a) => a.status === "PENDING"
    ).length;

    const confirmedCount = appointments.filter(
        (a) => a.status === "CONFIRMED"
    ).length;

    const completedCount = appointments.filter(
        (a) => a.status === "COMPLETED"
    ).length;

    const rejectedCount = appointments.filter(
        (a) => a.status === "REJECTED"
    ).length;

    const formatDate = (date: string) => {
        if (!date) return "N/A";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    };

    const formatTime = (time: string) => {
        if (!time) return "N/A";

        const [hours, minutes] = time.split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes), 0);

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-amber-100 text-amber-700";
            case "CONFIRMED":
                return "bg-blue-100 text-blue-700";
            case "COMPLETED":
                return "bg-green-100 text-green-700";
            case "REJECTED":
                return "bg-red-100 text-red-700";
            case "CANCELLED":
                return "bg-gray-100 text-gray-600";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    const filters: AppointmentFilter[] = [
        "ALL",
        "PENDING",
        "CONFIRMED",
        "REJECTED",
        "COMPLETED",
        "CANCELLED"
    ];

    return (
        <div className="flex min-h-screen bg-slate-50">

            <FacultySidebar />

            <main className="flex-1 min-w-0">

                <FacultyHeader />

                <div className="p-6 lg:p-8">

                    {/* Page heading */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">
                                Appointment Management
                            </h1>

                            <p className="text-sm text-slate-500 mt-1">
                                Review and manage student appointment requests.
                            </p>
                        </div>

                        <button
                            onClick={() => void fetchAppointments()}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                    </div>

                    {/* Statistics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

                        <StatCard
                            title="Total Appointments"
                            value={appointments.length}
                            icon={<CalendarDays size={21} />}
                            color="blue"
                        />

                        <StatCard
                            title="Pending"
                            value={pendingCount}
                            icon={<Clock size={21} />}
                            color="amber"
                        />

                        <StatCard
                            title="Confirmed"
                            value={confirmedCount}
                            icon={<CheckCircle size={21} />}
                            color="green"
                        />

                        <StatCard
                            title="Completed"
                            value={completedCount}
                            icon={<FileText size={21} />}
                            color="purple"
                        />

                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="flex items-center gap-2 p-4 mb-6 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            <AlertCircle size={18} />
                            {error}
                        </div>
                    )}

                    {/* Search and filters */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">

                        <div className="relative mb-5">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by student, PIN or reason..."
                                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {filters.map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => setActiveFilter(filter)}
                                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                                        activeFilter === filter
                                            ? "bg-blue-600 text-white"
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>

                    </div>

                    {/* Appointment list */}
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

                        <div className="p-5 border-b border-slate-100">
                            <h2 className="font-semibold text-slate-800">
                                Student Appointments
                            </h2>

                            <p className="text-xs text-slate-500 mt-1">
                                {filteredAppointments.length} appointment(s) found
                            </p>
                        </div>

                        {loading ? (
                            <div className="p-12 text-center text-slate-500">
                                <RefreshCw
                                    size={24}
                                    className="animate-spin mx-auto mb-3"
                                />
                                Loading appointments...
                            </div>
                        ) : filteredAppointments.length === 0 ? (
                            <div className="p-12 text-center">

                                <CalendarDays
                                    size={40}
                                    className="mx-auto mb-3 text-slate-300"
                                />

                                <h3 className="font-semibold text-slate-700">
                                    No appointments found
                                </h3>

                                <p className="text-sm text-slate-500 mt-1">
                                    No appointments match your current filters.
                                </p>

                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">

                                {filteredAppointments.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        className="p-5 hover:bg-slate-50 transition"
                                    >

                                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">

                                            {/* Appointment details */}
                                            <div className="flex-1">

                                                <div className="flex flex-wrap items-center gap-3 mb-3">

                                                    <h3 className="font-semibold text-slate-800">
                                                        Appointment #{appointment.id}
                                                    </h3>

                                                    <span
                                                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(appointment.status)}`}
                                                    >
                                                        {appointment.status}
                                                    </span>

                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">

                                                    <DetailItem
                                                        icon={<UserRound size={16} />}
                                                        label="Student"
                                                        value={appointment.studentName}
                                                    />

                                                    <DetailItem
                                                        icon={<FileText size={16} />}
                                                        label="College PIN"
                                                        value={appointment.studentPin}
                                                    />

                                                    <DetailItem
                                                        icon={<CalendarDays size={16} />}
                                                        label="Date"
                                                        value={formatDate(appointment.appointmentDate)}
                                                    />

                                                    <DetailItem
                                                        icon={<Clock size={16} />}
                                                        label="Time"
                                                        value={formatTime(appointment.appointmentTime)}
                                                    />

                                                </div>

                                                <div className="bg-slate-50 rounded-lg p-3">

                                                    <p className="text-xs font-semibold text-slate-500 mb-1">
                                                        APPOINTMENT REASON
                                                    </p>

                                                    <p className="text-sm text-slate-700">
                                                        {appointment.reason}
                                                    </p>

                                                </div>

                                            </div>

                                            {/* Actions */}
                                            <div className="flex flex-wrap lg:flex-col gap-2 lg:min-w-36">

                                                {appointment.status === "PENDING" && (
                                                    <>
                                                        <button
                                                            disabled={updatingId === appointment.id}
                                                            onClick={() =>
                                                                void handleStatusUpdate(
                                                                    appointment.id,
                                                                    "CONFIRMED"
                                                                )
                                                            }
                                                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                                                        >
                                                            <CheckCircle size={16} />
                                                            Confirm
                                                        </button>

                                                        <button
                                                            disabled={updatingId === appointment.id}
                                                            onClick={() =>
                                                                void handleStatusUpdate(
                                                                    appointment.id,
                                                                    "REJECTED"
                                                                )
                                                            }
                                                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-700 rounded-lg text-sm font-medium hover:bg-red-100 disabled:opacity-50"
                                                        >
                                                            <XCircle size={16} />
                                                            Reject
                                                        </button>
                                                    </>
                                                )}

                                                {appointment.status === "CONFIRMED" && (
                                                    <button
                                                        disabled={updatingId === appointment.id}
                                                        onClick={() =>
                                                            void handleStatusUpdate(
                                                                appointment.id,
                                                                "COMPLETED"
                                                            )
                                                        }
                                                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                                                    >
                                                        <CheckCircle size={16} />
                                                        Complete
                                                    </button>
                                                )}

                                                {updatingId === appointment.id && (
                                                    <p className="text-xs text-slate-500 text-center">
                                                        Updating...
                                                    </p>
                                                )}

                                            </div>

                                        </div>

                                    </div>
                                ))}

                            </div>
                        )}

                    </div>

                </div>

            </main>

        </div>
    );
}

interface StatCardProps {
    title: string;
    value: number;
    icon: React.ReactNode;
    color: "blue" | "amber" | "green" | "purple";
}

function StatCard({ title, value, icon, color }: StatCardProps) {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        amber: "bg-amber-50 text-amber-600",
        green: "bg-green-50 text-green-600",
        purple: "bg-purple-50 text-purple-600"
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5">

            <div className={`w-11 h-11 rounded-lg flex items-center justify-center mb-4 ${colors[color]}`}>
                {icon}
            </div>

            <p className="text-sm text-slate-500">
                {title}
            </p>

            <h3 className="text-2xl font-bold text-slate-800 mt-1">
                {value}
            </h3>

        </div>
    );
}

interface DetailItemProps {
    icon: React.ReactNode;
    label: string;
    value?: string;
}

function DetailItem({ icon, label, value }: DetailItemProps) {
    return (
        <div className="flex items-center gap-2 text-sm">

            <span className="text-slate-400">
                {icon}
            </span>

            <span className="text-slate-500">
                {label}:
            </span>

            <span className="font-medium text-slate-700">
                {value || "N/A"}
            </span>

        </div>
    );
}

export default FacultyAppointments;
