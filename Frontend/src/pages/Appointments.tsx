
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import {
    CalendarDays,
    Clock,
    MapPin,
    Plus,
    X,
    CheckCircle2,
} from "lucide-react";

import {
    getDepartments,
    getFacultyByDepartment,
    getMyAppointments,
    createAppointment,
    cancelAppointment,
    type Department,
    type Faculty,
    type Appointment,
} from "../services/appointmentService";

const Appointments = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [facultyMembers, setFacultyMembers] = useState<Faculty[]>([]);

    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [loadingFaculty, setLoadingFaculty] = useState(false);
    const [cancellingId, setCancellingId] = useState<number | null>(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [facultyError, setFacultyError] = useState("");

    const [formData, setFormData] = useState({
        departmentId: "",
        facultyPin: "",
        reason: "",
        date: "",
        time: "",
    });

    const [activeTab, setActiveTab] = useState("All");

    const today = new Date().toLocaleDateString("en-CA");

    // Load departments and appointments
    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [departmentData, appointmentData] = await Promise.all([
                getDepartments(),
                getMyAppointments(),
            ]);

            setDepartments(departmentData);
            setAppointments(appointmentData);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to load appointment information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Load faculty whenever the selected department changes
    const handleDepartmentChange = async (departmentId: string) => {
        setFormData((previous) => ({
            ...previous,
            departmentId,
            facultyPin: "",
        }));

        setFacultyMembers([]);
        setFacultyError("");
        setError("");

        if (!departmentId) {
            return;
        }

        try {
            setLoadingFaculty(true);

            const facultyData = await getFacultyByDepartment(
                Number(departmentId)
            );

            setFacultyMembers(facultyData);

            if (facultyData.length === 0) {
                setFacultyError(
                    "No faculty members are available in this department."
                );
            }
        } catch (err: any) {
            setFacultyError(
                err.response?.data?.message ||
                "Unable to load faculty members. Please try again."
            );
        } finally {
            setLoadingFaculty(false);
        }
    };

    // Reset booking form
    const resetForm = () => {
        setFormData({
            departmentId: "",
            facultyPin: "",
            reason: "",
            date: "",
            time: "",
        });

        setFacultyMembers([]);
        setFacultyError("");
    };

    // Filter appointments
    const filteredAppointments = appointments.filter((appointment) => {
        if (activeTab === "Upcoming") {
            return (
                ["PENDING", "CONFIRMED"].includes(appointment.status) &&
                appointment.appointmentDate >= today
            );
        }

        if (activeTab === "Completed") {
            return appointment.status === "COMPLETED";
        }

        if (activeTab === "Cancelled") {
            return appointment.status === "CANCELLED";
        }

        return true;
    });

    // Format backend time (10:30:00 -> 10:30 AM)
    const formatTime = (time: string) => {
        const [hours, minutes] = time.split(":").map(Number);

        const date = new Date();
        date.setHours(hours, minutes, 0, 0);

        return date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Create appointment
    const handleBooking = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!formData.facultyPin) {
            setError("Please select a faculty member.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const selectedDateTime = new Date(
                `${formData.date}T${formData.time}:00`
            );

            if (selectedDateTime <= new Date()) {
                setError("Please select a future appointment date and time.");
                return;
            }

            const newAppointment = await createAppointment({
                departmentId: Number(formData.departmentId),
                facultyPin: formData.facultyPin,
                appointmentDate: formData.date,
                appointmentTime: `${formData.time}:00`,
                reason: formData.reason.trim(),
            });

            setAppointments((previous) => [
                newAppointment,
                ...previous,
            ]);

            resetForm();
            setShowModal(false);
            setActiveTab("All");
            setSuccess("Appointment booked successfully!");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to book appointment. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Cancel appointment
    const handleCancel = async (id: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(id);
            setError("");
            setSuccess("");

            const updatedAppointment = await cancelAppointment(id);

            setAppointments((previous) =>
                previous.map((appointment) =>
                    appointment.appointmentId === id
                        ? updatedAppointment
                        : appointment
                )
            );

            setSuccess("Appointment cancelled successfully!");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to cancel appointment."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const getStatusStyle = (status: Appointment["status"]) => {
        switch (status) {
            case "PENDING":
                return "bg-yellow-50 text-yellow-700";

            case "CONFIRMED":
                return "bg-blue-50 text-blue-700";

            case "COMPLETED":
                return "bg-green-50 text-green-700";

            case "CANCELLED":
                return "bg-red-50 text-red-700";

            default:
                return "bg-slate-100 text-slate-600";
        }
    };

    const upcomingCount = appointments.filter(
        (a) =>
            ["PENDING", "CONFIRMED"].includes(a.status) &&
            a.appointmentDate >= today
    ).length;

    const completedCount = appointments.filter(
        (a) => a.status === "COMPLETED"
    ).length;

    return (
        <div className="min-h-screen bg-slate-50 flex">

            <Sidebar />

            <main className="flex-1 min-w-0 min-h-screen">
                <Header />

                <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">

                    {/* Page Heading */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                                My Appointments
                            </h1>

                            <p className="text-sm text-slate-500 mt-1">
                                Book and manage your campus appointments.
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                setError("");
                                setSuccess("");
                                resetForm();
                                setShowModal(true);
                            }}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
                        >
                            <Plus size={18} />
                            Book Appointment
                        </button>
                    </div>

                    {/* Error and Success Messages */}
                    {error && (
                        <div className="mb-5 p-4 rounded-xl bg-red-50 text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mb-5 p-4 rounded-xl bg-green-50 text-green-700 text-sm">
                            {success}
                        </div>
                    )}

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 mb-6 sm:mb-8">

                        <div className="bg-white border border-slate-200 rounded-2xl p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-500">
                                    Total Appointments
                                </p>
                                <CalendarDays className="text-indigo-600" size={21} />
                            </div>

                            <h2 className="text-3xl font-bold text-slate-900 mt-3">
                                {appointments.length}
                            </h2>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-2xl p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-500">
                                    Upcoming
                                </p>
                                <Clock className="text-blue-600" size={21} />
                            </div>

                            <h2 className="text-3xl font-bold text-slate-900 mt-3">
                                {upcomingCount}
                            </h2>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:col-span-2 xl:col-span-1">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-500">
                                    Completed
                                </p>
                                <CheckCircle2 className="text-green-600" size={21} />
                            </div>

                            <h2 className="text-3xl font-bold text-slate-900 mt-3">
                                {completedCount}
                            </h2>
                        </div>
                    </div>

                    {/* Appointment List */}
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">

                        {/* Tabs */}
                        <div className="p-4 sm:p-5 border-b border-slate-100">
                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {["All", "Upcoming", "Completed", "Cancelled"].map(
                                    (tab) => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveTab(tab)}
                                            className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition ${
                                                activeTab === tab
                                                    ? "bg-indigo-600 text-white"
                                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                            }`}
                                        >
                                            {tab}
                                        </button>
                                    )
                                )}
                            </div>
                        </div>

                        {/* Appointment Details */}
                        <div className="divide-y divide-slate-100">

                            {loading ? (
                                <div className="p-12 text-center text-slate-500">
                                    Loading appointments...
                                </div>
                            ) : filteredAppointments.length === 0 ? (
                                <div className="p-8 sm:p-12 text-center">
                                    <CalendarDays
                                        size={38}
                                        className="mx-auto text-slate-300 mb-3"
                                    />

                                    <h3 className="font-semibold text-slate-800">
                                        No appointments found
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-1">
                                        Your appointments will appear here.
                                    </p>
                                </div>
                            ) : (
                                filteredAppointments.map((appointment) => (
                                    <div
                                        key={appointment.appointmentId}
                                        className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-5"
                                    >
                                        <div className="flex items-start gap-3 sm:gap-4 min-w-0">

                                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                                                <CalendarDays
                                                    size={22}
                                                    className="text-indigo-600"
                                                />
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="font-semibold text-slate-900 break-words">
                                                    {appointment.reason}
                                                </h3>

                                                <p className="text-sm text-slate-500 mt-1">
                                                    {appointment.departmentName}
                                                </p>

                                                {appointment.facultyName && (
                                                    <p className="text-sm text-slate-600 mt-1">
                                                        Faculty: {appointment.facultyName}
                                                    </p>
                                                )}

                                                <div className="flex flex-wrap gap-3 sm:gap-4 mt-3 text-sm text-slate-500">

                                                    <span className="flex items-center gap-1.5">
                                                        <CalendarDays size={15} />
                                                        {appointment.appointmentDate}
                                                    </span>

                                                    <span className="flex items-center gap-1.5">
                                                        <Clock size={15} />
                                                        {formatTime(appointment.appointmentTime)}
                                                    </span>

                                                    <span className="flex items-center gap-1.5">
                                                        <MapPin size={15} />
                                                        Campus
                                                    </span>

                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between md:justify-end gap-3 pl-14 md:pl-0">

                                            <span
                                                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusStyle(
                                                    appointment.status
                                                )}`}
                                            >
                                                {appointment.status}
                                            </span>

                                            {["PENDING", "CONFIRMED"].includes(
                                                appointment.status
                                            ) && (
                                                <button
                                                    onClick={() =>
                                                        handleCancel(appointment.appointmentId)
                                                    }
                                                    disabled={
                                                        cancellingId === appointment.appointmentId
                                                    }
                                                    className="text-sm font-medium text-red-600 hover:text-red-700 px-3 py-2 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
                                                >
                                                    {cancellingId === appointment.appointmentId
                                                        ? "Cancelling..."
                                                        : "Cancel"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Booking Modal */}
            {showModal && (
                <div
                    className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3 sm:p-4"
                    onClick={(e) => {
                        if (e.target === e.currentTarget && !submitting) {
                            setShowModal(false);
                        }
                    }}
                >
                    <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">

                        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Book an Appointment
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    Choose your department, faculty and preferred time.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowModal(false)}
                                disabled={submitting}
                                className="text-slate-400 hover:text-slate-700 p-2 rounded-lg hover:bg-slate-100 transition"
                                aria-label="Close booking form"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleBooking} className="p-4 sm:p-6 space-y-5">

                            {/* Department */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Department
                                </label>

                                <select
                                    required
                                    value={formData.departmentId}
                                    onChange={(e) =>
                                        handleDepartmentChange(e.target.value)
                                    }
                                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Select department</option>

                                    {departments.map((department) => (
                                        <option
                                            key={department.departmentId}
                                            value={department.departmentId}
                                        >
                                            {department.departmentName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Faculty */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Select Faculty
                                </label>

                                <select
                                    required
                                    value={formData.facultyPin}
                                    disabled={
                                        !formData.departmentId ||
                                        loadingFaculty ||
                                        facultyMembers.length === 0
                                    }
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            facultyPin: e.target.value,
                                        })
                                    }
                                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                                >
                                    <option value="">
                                        {!formData.departmentId
                                            ? "Select department first"
                                            : loadingFaculty
                                                ? "Loading faculty..."
                                                : facultyMembers.length === 0
                                                    ? "No faculty available"
                                                    : "Select faculty"}
                                    </option>

                                    {facultyMembers.map((faculty) => (
                                        <option
                                            key={faculty.collegePin}
                                            value={faculty.collegePin}
                                        >
                                            {faculty.fullName}
                                        </option>
                                    ))}
                                </select>

                                {facultyError && (
                                    <p className="text-xs text-red-600 mt-2">
                                        {facultyError}
                                    </p>
                                )}

                                {formData.facultyPin && (
                                    <p className="text-xs text-green-600 mt-2">
                                        Faculty selected successfully.
                                    </p>
                                )}
                            </div>

                            {/* Reason */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Reason for Appointment
                                </label>

                                <textarea
                                    required
                                    maxLength={255}
                                    value={formData.reason}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            reason: e.target.value,
                                        })
                                    }
                                    placeholder="Describe why you need this appointment"
                                    rows={3}
                                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                />
                            </div>

                            {/* Date */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Appointment Date
                                </label>

                                <input
                                    type="date"
                                    required
                                    min={today}
                                    value={formData.date}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            date: e.target.value,
                                        })
                                    }
                                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            {/* Time */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Preferred Time
                                </label>

                                <select
                                    required
                                    value={formData.time}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            time: e.target.value,
                                        })
                                    }
                                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Select time</option>
                                    <option value="09:00">09:00 AM</option>
                                    <option value="10:00">10:00 AM</option>
                                    <option value="11:00">11:00 AM</option>
                                    <option value="12:00">12:00 PM</option>
                                    <option value="14:00">02:00 PM</option>
                                    <option value="15:00">03:00 PM</option>
                                    <option value="16:00">04:00 PM</option>
                                </select>
                            </div>

                            {error && (
                                <p className="text-sm text-red-600">{error}</p>
                            )}

                            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        resetForm();
                                        setShowModal(false);
                                        setError("");
                                    }}
                                    disabled={submitting}
                                    className="w-full sm:flex-1 border border-slate-300 text-slate-700 rounded-xl py-3 text-sm font-semibold hover:bg-slate-50 transition"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        submitting ||
                                        loadingFaculty ||
                                        departments.length === 0 ||
                                        !formData.facultyPin
                                    }
                                    className="w-full sm:flex-1 bg-indigo-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
                                >
                                    {submitting ? "Booking..." : "Confirm Booking"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Appointments;
