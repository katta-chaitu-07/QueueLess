
import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
    Layers,
    Plus,
    Search,
    Power,
    X,
    Building2,
    FileText,
    Ticket,
    Loader2
} from "lucide-react";

import {
    getAllDepartments
} from "../../services/departmentService";

import type {
    Department
} from "../../services/departmentService";

import {
    getAllQueues,
    createQueue,
    deleteQueue
} from "../../services/adminQueueService";

import type {
    QueueResponse
} from "../../services/adminQueueService";

interface Queue {
    queueId: number;
    queueName: string;
    description: string | null;
    departmentId: number;
    departmentName: string;
    active: boolean;
}

interface QueueFormData {
    queueName: string;
    description: string;
    departmentId: string;
}

function QueueManagement() {
    const [queues, setQueues] = useState<Queue[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const [error, setError] = useState("");

    const [formData, setFormData] = useState<QueueFormData>({
        queueName: "",
        description: "",
        departmentId: ""
    });

    // LOAD QUEUES AND DEPARTMENTS
    const loadData = useCallback(async () => {
        try {
            setError("");

            const [queueData, departmentData] = await Promise.all([
                getAllQueues(),
                getAllDepartments()
            ]);

            setDepartments(departmentData);

            const departmentMap = new Map(
                departmentData.map((department) => [
                    department.departmentId,
                    department.departmentName
                ])
            );

            const mappedQueues: Queue[] = queueData.map(
                (queue: QueueResponse) => ({
                    queueId: queue.queueId,
                    queueName: queue.queueName,
                    description: queue.description,
                    departmentId: queue.departmentId,
                    departmentName:
                        departmentMap.get(queue.departmentId) ??
                        "Unknown Department",
                    active: queue.active
                })
            );

            setQueues(mappedQueues);

        } catch (err) {
            console.error("Failed to load queue data:", err);
            setError("Failed to load queues and departments.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // SEARCH
    const filteredQueues = queues.filter((queue) =>
        `${queue.queueName} ${queue.departmentName} ${queue.description ?? ""}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    // STATISTICS
    const departmentsServed = new Set(
        queues.map((queue) => queue.departmentId)
    ).size;

    // FORM CHANGE
    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // RESET FORM
    const resetForm = () => {
        setFormData({
            queueName: "",
            description: "",
            departmentId: ""
        });

        setShowForm(false);
        setError("");
    };

    // CREATE QUEUE
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!formData.departmentId) {
            setError("Please select a department.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            await createQueue({
                queueName: formData.queueName.trim(),
                description: formData.description.trim(),
                departmentId: Number(formData.departmentId)
            });

            resetForm();
            await loadData();

        } catch (err) {
            console.error("Failed to create queue:", err);
            setError("Failed to create queue. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    // DEACTIVATE QUEUE
    const handleDelete = async (queueId: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this queue?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(queueId);
            setError("");

            await deleteQueue(queueId);
            await loadData();

        } catch (err) {
            console.error("Failed to deactivate queue:", err);
            setError("Failed to deactivate queue.");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100">

            {/* HEADER */}
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 lg:px-10">

                <div>
                    <h1 className="text-xl font-bold text-slate-800">
                        Queue Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage queues across university departments.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setError("");
                        setShowForm(true);
                    }}
                    className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                    <Plus size={18} />
                    Create Queue
                </button>

            </header>

            <main className="space-y-7 p-5 sm:p-7 lg:p-10">

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <span>{error}</span>

                        <button
                            onClick={() => setError("")}
                            className="font-semibold"
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}

                {/* STATISTICS */}
                <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                    <StatCard
                        title="Total Active Queues"
                        value={queues.length}
                        icon={<Layers size={23} />}
                        color="bg-blue-50 text-blue-600"
                    />

                    <StatCard
                        title="Departments Served"
                        value={departmentsServed}
                        icon={<Ticket size={23} />}
                        color="bg-green-50 text-green-600"
                    />

                    <StatCard
                        title="Available Departments"
                        value={departments.length}
                        icon={<Building2 size={23} />}
                        color="bg-orange-50 text-orange-600"
                    />

                </section>

                {/* QUEUE LIST */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b border-slate-200 p-5">
                        <h2 className="text-lg font-bold text-slate-800">
                            All Queues
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            View and manage department queues.
                        </p>
                    </div>

                    {/* SEARCH */}
                    <div className="border-b border-slate-100 p-5">

                        <div className="relative max-w-md">

                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                placeholder="Search queue or department..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                            />

                        </div>

                    </div>

                    {/* TABLE */}
                    {loading ? (

                        <div className="flex flex-col items-center justify-center px-5 py-16">

                            <Loader2
                                size={35}
                                className="animate-spin text-blue-600"
                            />

                            <p className="mt-4 text-sm text-slate-500">
                                Loading queues...
                            </p>

                        </div>

                    ) : filteredQueues.length === 0 ? (

                        <div className="px-5 py-16 text-center">

                            <Layers
                                size={42}
                                className="mx-auto text-slate-300"
                            />

                            <h3 className="mt-4 font-semibold text-slate-700">
                                No queues found
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                {searchTerm
                                    ? "Try a different search term."
                                    : "Create a queue to get started."
                                }
                            </p>

                        </div>

                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full text-left text-sm">

                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">Queue ID</th>
                                        <th className="px-5 py-4">Queue Name</th>
                                        <th className="px-5 py-4">Department</th>
                                        <th className="px-5 py-4">Description</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {filteredQueues.map((queue) => (

                                        <tr
                                            key={queue.queueId}
                                            className="hover:bg-slate-50"
                                        >

                                            <td className="px-5 py-4 font-medium text-slate-600">
                                                #{queue.queueId}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">

                                                    <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                                                        <Layers size={19} />
                                                    </div>

                                                    <span className="font-semibold text-slate-800">
                                                        {queue.queueName}
                                                    </span>

                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {queue.departmentName}
                                            </td>

                                            <td className="max-w-xs px-5 py-4 text-slate-500">
                                                {queue.description || "No description"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                    Active
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">

                                                <button
                                                    onClick={() => handleDelete(queue.queueId)}
                                                    disabled={deletingId === queue.queueId}
                                                    title="Deactivate queue"
                                                    className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {deletingId === queue.queueId ? (
                                                        <Loader2
                                                            size={17}
                                                            className="animate-spin"
                                                        />
                                                    ) : (
                                                        <Power size={17} />
                                                    )}
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

            {/* CREATE QUEUE MODAL */}
            {showForm && (

                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="my-8 w-full max-w-lg rounded-2xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-slate-200 p-5">

                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    Create Queue
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Enter queue information.
                                </p>
                            </div>

                            <button
                                onClick={resetForm}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-5">

                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <Layers size={17} />
                                    Queue Name
                                </label>

                                <input
                                    required
                                    maxLength={100}
                                    name="queueName"
                                    value={formData.queueName}
                                    onChange={handleChange}
                                    placeholder="Enter queue name"
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <Building2 size={17} />
                                    Department
                                </label>

                                <select
                                    required
                                    name="departmentId"
                                    value={formData.departmentId}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="">
                                        Select department
                                    </option>

                                    {departments.map((department) => (
                                        <option
                                            key={department.departmentId}
                                            value={department.departmentId}
                                        >
                                            {department.departmentName}
                                        </option>
                                    ))}
                                </select>

                                {departments.length === 0 && (
                                    <p className="mt-2 text-xs text-orange-600">
                                        No active departments available. Create a department first.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <FileText size={17} />
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    maxLength={500}
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Describe this queue..."
                                    className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">

                                <button
                                    type="button"
                                    onClick={resetForm}
                                    disabled={saving}
                                    className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || departments.length === 0}
                                    className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {saving && (
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}

                                    {saving ? "Creating..." : "Create Queue"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

interface StatCardProps {
    title: string;
    value: number;
    icon: React.ReactNode;
    color: string;
}

function StatCard({ title, value, icon, color }: StatCardProps) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

                <div>
                    <p className="text-sm text-slate-500">{title}</p>

                    <h3 className="mt-2 text-3xl font-bold text-slate-800">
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

export default QueueManagement;
