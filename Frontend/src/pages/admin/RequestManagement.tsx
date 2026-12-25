
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Search,
    ClipboardList,
    Clock,
    CheckCircle,
    XCircle,
    Building2,
    User,
} from "lucide-react";

import adminRequestService from "../../services/adminRequestService";
import type { ServiceRequest } from "../../services/adminRequestService";

const statusOptions = [
    "ALL",
    "PENDING",
    "APPROVED",
    "REJECTED",
    "COMPLETED",
];

function RequestManagement() {
    const navigate = useNavigate();

    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const fetchRequests = useCallback(async () => {
        try {
            setError("");

            const data = await adminRequestService.getAllRequests();
            setRequests(data);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load student requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleStatusUpdate = async (
        requestId: number,
        status: ServiceRequest["status"]
    ) => {
        try {
            setUpdatingId(requestId);
            setError("");

            await adminRequestService.updateRequestStatus(requestId, status);
            await fetchRequests();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to update request status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredRequests = useMemo(() => {
        return requests.filter((request) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                request.studentName.toLowerCase().includes(search) ||
                request.studentPin.toLowerCase().includes(search) ||
                request.departmentName.toLowerCase().includes(search) ||
                request.requestTitle.toLowerCase().includes(search) ||
                String(request.requestId).includes(search);

            const matchesStatus =
                selectedStatus === "ALL" ||
                request.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });
    }, [requests, searchTerm, selectedStatus]);

    const countByStatus = (status: string) => {
        if (status === "ALL") {
            return requests.length;
        }

        return requests.filter(
            (request) => request.status === status
        ).length;
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-yellow-100 text-yellow-700";
            case "APPROVED":
                return "bg-blue-100 text-blue-700";
            case "REJECTED":
                return "bg-red-100 text-red-700";
            case "COMPLETED":
                return "bg-green-100 text-green-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString();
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

                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            Student Request Management
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Monitor student service requests across departments
                        </p>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-6">

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
                        {error}
                    </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Total Requests</p>
                            <ClipboardList className="text-blue-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {requests.length}
                        </h2>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Pending</p>
                            <Clock className="text-yellow-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {countByStatus("PENDING")}
                        </h2>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Approved</p>
                            <CheckCircle className="text-blue-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {countByStatus("APPROVED")}
                        </h2>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Rejected</p>
                            <XCircle className="text-red-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {countByStatus("REJECTED")}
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
                                placeholder="Search by student, PIN, department or request..."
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

                {/* Requests Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

                    <div className="p-5 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-800">
                            All Student Requests
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Showing {filteredRequests.length} requests
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-600 text-sm">
                                <tr>
                                    <th className="px-5 py-4">Request ID</th>
                                    <th className="px-5 py-4">Student</th>
                                    <th className="px-5 py-4">Department</th>
                                    <th className="px-5 py-4">Request Details</th>
                                    <th className="px-5 py-4">Created At</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filteredRequests.map((request) => (
                                    <tr
                                        key={request.requestId}
                                        className="hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-4 font-medium text-gray-800">
                                            #{request.requestId}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-800">
                                                {request.studentName}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                PIN: {request.studentPin}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-gray-700">
                                                <Building2 size={16} className="text-gray-400" />
                                                {request.departmentName}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 max-w-xs">
                                            <p className="font-medium text-gray-800">
                                                {request.requestTitle}
                                            </p>
                                            <p className="text-sm text-gray-500 mt-1 truncate">
                                                {request.description}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {formatDate(request.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(request.status)}`}
                                            >
                                                {request.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex flex-col gap-2 min-w-28">

                                                {request.status === "PENDING" && (
                                                    <>
                                                        <button
                                                            disabled={updatingId === request.requestId}
                                                            onClick={() =>
                                                                handleStatusUpdate(request.requestId, "APPROVED")
                                                            }
                                                            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs hover:bg-blue-700 disabled:opacity-50"
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            disabled={updatingId === request.requestId}
                                                            onClick={() =>
                                                                handleStatusUpdate(request.requestId, "REJECTED")
                                                            }
                                                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700 disabled:opacity-50"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}

                                                {request.status === "APPROVED" && (
                                                    <button
                                                        disabled={updatingId === request.requestId}
                                                        onClick={() =>
                                                            handleStatusUpdate(request.requestId, "COMPLETED")
                                                        }
                                                        className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        Mark Completed
                                                    </button>
                                                )}

                                                {updatingId === request.requestId && (
                                                    <span className="text-xs text-gray-500">
                                                        Updating...
                                                    </span>
                                                )}

                                                {(request.status === "REJECTED" ||
                                                    request.status === "COMPLETED") && (
                                                    <span className="text-xs text-gray-400">
                                                        No actions available
                                                    </span>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {loading && (
                            <div className="text-center py-14 text-gray-500">
                                Loading student requests...
                            </div>
                        )}

                        {!loading && filteredRequests.length === 0 && (
                            <div className="text-center py-14">
                                <User
                                    size={42}
                                    className="mx-auto text-gray-300 mb-3"
                                />

                                <h3 className="text-gray-700 font-semibold">
                                    No requests found
                                </h3>

                                <p className="text-sm text-gray-500 mt-1">
                                    Student requests will appear here when available.
                                </p>
                            </div>
                        )}

                    </div>
                </div>

            </main>
        </div>
    );
}

export default RequestManagement;
