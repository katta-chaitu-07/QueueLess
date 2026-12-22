
import { useCallback, useEffect, useState } from "react";
import {
    RefreshCw,
    Users,
    Clock,
    CheckCircle,
    Ticket,
    SkipForward,
    Play,
    AlertCircle,
} from "lucide-react";

import FacultySidebar from "../../components/FacultySidebar";
import FacultyHeader from "../../components/FacultyHeader";

import {
    getAllQueues,
    getTicketsByQueue,
    getQueueSummary,
    callNextStudent,
    skipTicket,
    updateTicketStatus,
} from "../../services/facultyQueueService";

import type {
    QueueResponse,
    QueueTicketResponse,
    QueueSummaryResponse,
} from "../../services/facultyQueueService";

function FacultyQueue() {
    const [queues, setQueues] = useState<QueueResponse[]>([]);
    const [selectedQueueId, setSelectedQueueId] = useState<number | null>(null);

    const [tickets, setTickets] = useState<QueueTicketResponse[]>([]);
    const [summary, setSummary] = useState<QueueSummaryResponse | null>(null);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const loadQueueData = useCallback(async (queueId: number) => {
        try {
            setError("");

            const [ticketData, summaryData] = await Promise.all([
                getTicketsByQueue(queueId),
                getQueueSummary(queueId),
            ]);

            setTickets(ticketData);
            setSummary(summaryData);
        } catch (err) {
            console.error("Failed to load queue data:", err);
            setError("Unable to load queue data. Please try again.");
        }
    }, []);

    const loadQueues = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const queueData = await getAllQueues();

            const activeQueues = queueData.filter((queue) => queue.active);

            setQueues(activeQueues);

            if (activeQueues.length > 0) {
                setSelectedQueueId((currentId) => {
                    if (
                        currentId !== null &&
                        activeQueues.some((queue) => queue.queueId === currentId)
                    ) {
                        return currentId;
                    }

                    return activeQueues[0].queueId;
                });
            } else {
                setSelectedQueueId(null);
                setTickets([]);
                setSummary(null);
            }
        } catch (err) {
            console.error("Failed to load queues:", err);
            setError("Unable to load queues. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadQueues();
    }, [loadQueues]);

    useEffect(() => {
        if (selectedQueueId === null) {
            return;
        }

        void loadQueueData(selectedQueueId);
    }, [selectedQueueId, loadQueueData]);

    const handleCallNext = async () => {
        if (selectedQueueId === null) return;

        try {
            setActionLoading(true);
            setError("");

            await callNextStudent(selectedQueueId);

            await loadQueueData(selectedQueueId);
        } catch (err) {
            console.error("Failed to call next student:", err);
            setError("Unable to call the next student. Check the queue status and try again.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleComplete = async (ticketId: number) => {
        if (!window.confirm("Mark this ticket as completed?")) return;
        if (selectedQueueId === null) return;

        try {
            setActionLoading(true);
            setError("");

            await updateTicketStatus(ticketId, "COMPLETED");

            await loadQueueData(selectedQueueId);
        } catch (err) {
            console.error("Failed to complete ticket:", err);
            setError("Unable to complete this ticket.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleSkip = async (ticketId: number) => {
        if (!window.confirm("Are you sure you want to skip this student?")) return;
        if (selectedQueueId === null) return;

        try {
            setActionLoading(true);
            setError("");

            await skipTicket(ticketId);

            await loadQueueData(selectedQueueId);
        } catch (err) {
            console.error("Failed to skip ticket:", err);
            setError("Unable to skip this ticket.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleRefresh = async () => {
        if (selectedQueueId === null) {
            await loadQueues();
            return;
        }

        try {
            setActionLoading(true);
            await loadQueueData(selectedQueueId);
        } finally {
            setActionLoading(false);
        }
    };

    const servingTicket = tickets.find(
        (ticket) => ticket.status.toUpperCase() === "SERVING"
    );

    const waitingTickets = tickets
        .filter((ticket) => ticket.status.toUpperCase() === "WAITING")
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

    const selectedQueue = queues.find(
        (queue) => queue.queueId === selectedQueueId
    );

    const StatCard = ({
        title,
        value,
        icon,
        color,
    }: {
        title: string;
        value: number;
        icon: React.ReactNode;
        color: string;
    }) => (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-slate-500">{title}</p>
                    <h2 className="mt-2 text-3xl font-bold text-slate-800">
                        {value}
                    </h2>
                </div>

                <div className={`rounded-xl p-3 ${color}`}>
                    {icon}
                </div>
            </div>
        </div>
    );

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
                                Queue Management
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Manage student tickets and queue operations.
                            </p>
                        </div>

                        <button
                            onClick={handleRefresh}
                            disabled={loading || actionLoading}
                            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            <RefreshCw size={17} />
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

                    {/* Queue Selector */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Select Queue
                        </label>

                        <select
                            value={selectedQueueId ?? ""}
                            onChange={(e) =>
                                setSelectedQueueId(
                                    e.target.value ? Number(e.target.value) : null
                                )
                            }
                            disabled={loading || queues.length === 0}
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 sm:max-w-md"
                        >
                            {queues.length === 0 && (
                                <option value="">No active queues available</option>
                            )}

                            {queues.map((queue) => (
                                <option
                                    key={queue.queueId}
                                    value={queue.queueId}
                                >
                                    {queue.queueName}
                                </option>
                            ))}
                        </select>

                        {selectedQueue && (
                            <p className="mt-3 text-sm text-slate-500">
                                {selectedQueue.description || "No description available"}
                            </p>
                        )}
                    </section>

                    {loading ? (
                        <div className="rounded-xl bg-white p-10 text-center text-slate-500">
                            Loading queues...
                        </div>
                    ) : queues.length === 0 ? (
                        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                            <Ticket className="mx-auto text-slate-400" size={40} />
                            <h2 className="mt-4 font-semibold text-slate-800">
                                No active queues found
                            </h2>
                            <p className="mt-2 text-sm text-slate-500">
                                Create or activate a queue before managing tickets.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Statistics */}
                            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <StatCard
                                    title="Waiting Students"
                                    value={summary?.waitingCount ?? 0}
                                    icon={<Users size={23} />}
                                    color="bg-blue-50 text-blue-700"
                                />

                                <StatCard
                                    title="Currently Serving"
                                    value={summary?.servingCount ?? 0}
                                    icon={<Clock size={23} />}
                                    color="bg-orange-50 text-orange-600"
                                />

                                <StatCard
                                    title="Completed"
                                    value={summary?.completedCount ?? 0}
                                    icon={<CheckCircle size={23} />}
                                    color="bg-green-50 text-green-700"
                                />

                                <StatCard
                                    title="Total Tickets"
                                    value={summary?.totalTickets ?? 0}
                                    icon={<Ticket size={23} />}
                                    color="bg-purple-50 text-purple-700"
                                />
                            </section>

                            {/* Currently Serving */}
                            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="mb-5">
                                    <h2 className="text-lg font-bold text-slate-800">
                                        Currently Serving
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Manage the student currently being served.
                                    </p>
                                </div>

                                {servingTicket ? (
                                    <div className="rounded-xl border border-orange-200 bg-orange-50 p-5">
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div>
                                                <span className="text-sm font-medium text-orange-700">
                                                    Current Ticket
                                                </span>

                                                <h3 className="mt-2 text-3xl font-bold text-slate-800">
                                                    {servingTicket.ticketNumber}
                                                </h3>

                                                <p className="mt-2 text-sm text-slate-600">
                                                    College PIN: {servingTicket.collegePin}
                                                </p>
                                            </div>

                                            <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
                                                SERVING
                                            </span>
                                        </div>

                                        <div className="mt-5 flex flex-wrap gap-3">
                                            <button
                                                onClick={() => handleComplete(servingTicket.ticketId)}
                                                disabled={actionLoading}
                                                className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                            >
                                                <CheckCircle size={17} />
                                                Complete
                                            </button>

                                            <button
                                                onClick={() => handleSkip(servingTicket.ticketId)}
                                                disabled={actionLoading}
                                                className="flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
                                            >
                                                <SkipForward size={17} />
                                                Skip
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-lg bg-slate-50 p-8 text-center">
                                        <Clock className="mx-auto text-slate-400" size={35} />

                                        <p className="mt-3 font-medium text-slate-700">
                                            No student is currently being served.
                                        </p>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Call the next student to begin.
                                        </p>
                                    </div>
                                )}

                                <button
                                    onClick={handleCallNext}
                                    disabled={
                                        actionLoading ||
                                        !selectedQueueId ||
                                        waitingTickets.length === 0
                                    }
                                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Play size={18} />
                                    {actionLoading ? "Processing..." : "Call Next Student"}
                                </button>
                            </section>

                            {/* Waiting Students */}
                            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-800">
                                            Waiting Students
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Students waiting in this queue.
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                                        {waitingTickets.length} Waiting
                                    </span>
                                </div>

                                {waitingTickets.length === 0 ? (
                                    <div className="p-10 text-center">
                                        <Users className="mx-auto text-slate-400" size={35} />

                                        <p className="mt-3 font-medium text-slate-700">
                                            No students waiting
                                        </p>

                                        <p className="mt-1 text-sm text-slate-500">
                                            The waiting list is currently empty.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead className="bg-slate-50 text-slate-500">
                                                <tr>
                                                    <th className="px-5 py-4 font-semibold">
                                                        Position
                                                    </th>
                                                    <th className="px-5 py-4 font-semibold">
                                                        Ticket Number
                                                    </th>
                                                    <th className="px-5 py-4 font-semibold">
                                                        College PIN
                                                    </th>
                                                    <th className="px-5 py-4 font-semibold">
                                                        Status
                                                    </th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-slate-100">
                                                {waitingTickets.map((ticket) => (
                                                    <tr
                                                        key={ticket.ticketId}
                                                        className="hover:bg-slate-50"
                                                    >
                                                        <td className="px-5 py-4 font-semibold text-slate-700">
                                                            {ticket.position ?? "-"}
                                                        </td>

                                                        <td className="px-5 py-4 font-semibold text-blue-700">
                                                            {ticket.ticketNumber}
                                                        </td>

                                                        <td className="px-5 py-4 text-slate-600">
                                                            {ticket.collegePin}
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                                                WAITING
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

export default FacultyQueue;
