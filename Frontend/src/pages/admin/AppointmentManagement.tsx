
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    Search,
    Clock,
    User,
    Building2,
    ClipboardList,
    RefreshCw,
} from "lucide-react";

import {
    getAllAppointments,
    updateAppointmentStatus,
    type Appointment,
    type AppointmentStatus,
} from "../../services/adminAppointmentService";

const statusOptions = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "REJECTED",
    "COMPLETED",
    "CANCELLED",
];

function AppointmentManagement() {
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const fetchAppointments = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllAppointments();
            setAppointments(data);
        } catch (err: unknown) {
            console.error("Failed to load appointments:", err);
            setError(
                "Unable to load appointments. Please check the backend connection and try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchAppointments();
    }, [fetchAppointments]);

    const handleStatusUpdate = async (
        appointmentId: number,
        status: AppointmentStatus
    ) => {
        try {
            setUpdatingId(appointmentId);
            setError("");

            const updatedAppointment = await updateAppointmentStatus(
                appointmentId,
                status
            );

            setAppointments((previous) =>
                previous.map((appointment) =>
                    appointment.id === appointmentId
                        ? updatedAppointment
                        : appointment
                )
            );
        } catch (err: unknown) {
            console.error("Failed to update appointment:", err);
            setError(
                "Unable to update appointment status. Please try again."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredAppointments = useMemo(() => {
        return appointments.filter((appointment) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                appointment.studentName.toLowerCase().includes(search) ||
                appointment.studentPin.toLowerCase().includes(search) ||
                appointment.departmentName.toLowerCase().includes(search) ||
                String(appointment.id).includes(search);

            const matchesStatus =
                selectedStatus === "ALL" ||
                appointment.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });
    }, [appointments, searchTerm, selectedStatus]);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-yellow-100 text-yellow-700";
            case "CONFIRMED":
                return "bg-blue-100 text-blue-700";
            case "REJECTED":
                return "bg-red-100 text-red-700";
            case "COMPLETED":
                return "bg-green-100 text-green-700";
            case "CANCELLED":
                return "bg-gray-200 text-gray-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const countByStatus = (status: string) => {
        if (status === "ALL") {
            return appointments.length;
        }

        return appointments.filter(
            (appointment) => appointment.status === status
        ).length;
    };

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-5">
                <div className="max-w-7xl mx-auto flex items-center gap-4">
                    <button
                        onClick={() => navigate("/admin/dashboard")}
                        className="p-2 rounded-lg hover:bg-gray-100"
                    >
                        <ArrowLeft size={22} />
                    </button>

                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-800">
                            Appointment Management
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Monitor and manage student appointments
                        </p>
                    </div>

                    <button
                        onClick={() => void fetchAppointments()}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-6">

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <p className="text-sm">{error}</p>

                        <button
                            onClick={() => void fetchAppointments()}
                            className="font-semibold text-sm underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Total Appointments</p>
                            <CalendarDays className="text-blue-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {loading ? "..." : appointments.length}
                        </h2>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Pending</p>
                            <Clock className="text-yellow-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {loading ? "..." : countByStatus("PENDING")}
                        </h2>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Confirmed</p>
                            <ClipboardList className="text-blue-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {loading ? "..." : countByStatus("CONFIRMED")}
                        </h2>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Completed</p>
                            <User className="text-green-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {loading ? "..." : countByStatus("COMPLETED")}
                        </h2>
                    </div>

                </div>

                {/* Search and Filter */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">

                    <div className="flex flex-col lg:flex-row gap-4">

                        <div className="relative flex-1">
                            <Search
                                size={19}
                                className="absolute left-3 top-3 text-gray-400"
                            />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by student name, PIN, department or appointment ID..."
                                className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {statusOptions.map((status) => (
                                <option key={status} value={status}>
                                    {status === "ALL" ? "All Statuses" : status}
                                </option>
                            ))}
                        </select>

                    </div>

                </div>

                {/* Appointment Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

                    <div className="p-5 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-800">
                            All Appointments
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Showing {filteredAppointments.length} appointments
                        </p>
                    </div>

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-600 text-sm">
                                <tr>
                                    <th className="px-5 py-4">Appointment ID</th>
                                    <th className="px-5 py-4">Student</th>
                                    <th className="px-5 py-4">Department</th>
                                    <th className="px-5 py-4">Date & Time</th>
                                    <th className="px-5 py-4">Reason</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {filteredAppointments.map((appointment) => (
                                    <tr
                                        key={appointment.id}
                                        className="hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-4 font-medium text-gray-800">
                                            #{appointment.id}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-800">
                                                {appointment.studentName}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                PIN: {appointment.studentPin}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-gray-700">
                                                <Building2 size={16} className="text-gray-400" />
                                                {appointment.departmentName}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-gray-800">
                                                {appointment.appointmentDate}
                                            </p>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {appointment.appointmentTime}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 max-w-xs">
                                            <p className="text-sm text-gray-600 truncate">
                                                {appointment.reason}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                                                    appointment.status
                                                )}`}
                                            >
                                                {appointment.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            {appointment.status === "PENDING" && (
                                                <div className="flex flex-col gap-2">
                                                    <button
                                                        disabled={updatingId === appointment.id}
                                                        onClick={() =>
                                                            void handleStatusUpdate(
                                                                appointment.id,
                                                                "CONFIRMED"
                                                            )
                                                        }
                                                        className="text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
                                                    >
                                                        Approve
                                                    </button>

                                                    <button
                                                        disabled={updatingId === appointment.id}
                                                        onClick={() =>
                                                            void handleStatusUpdate(
                                                                appointment.id,
                                                                "REJECTED"
                                                            )
                                                        }
                                                        className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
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
                                                    className="text-sm font-medium text-green-600 hover:text-green-800 disabled:opacity-50"
                                                >
                                                    Mark Completed
                                                </button>
                                            )}

                                            {updatingId === appointment.id && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Updating...
                                                </p>
                                            )}

                                            {(appointment.status === "REJECTED" ||
                                                appointment.status === "COMPLETED" ||
                                                appointment.status === "CANCELLED") && (
                                                <span className="text-xs text-gray-400">
                                                    No actions
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}

                            </tbody>

                        </table>

                        {loading && (
                            <div className="text-center py-14 text-gray-500">
                                <RefreshCw
                                    size={30}
                                    className="mx-auto animate-spin mb-3"
                                />
                                Loading appointments...
                            </div>
                        )}

                        {!loading && filteredAppointments.length === 0 && (
                            <div className="text-center py-14">
                                <CalendarDays
                                    size={42}
                                    className="mx-auto text-gray-300 mb-3"
                                />

                                <h3 className="text-gray-700 font-semibold">
                                    No appointments found
                                </h3>

                                <p className="text-sm text-gray-500 mt-1">
                                    Appointments will appear here when available.
                                </p>
                            </div>
                        )}

                    </div>

                </div>

            </main>
        </div>
    );
}

export default AppointmentManagement;
