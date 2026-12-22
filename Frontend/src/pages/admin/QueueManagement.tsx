
import { useState } from "react";
import {
    Layers,
    Plus,
    Search,
    Edit,
    Power,
    X,
    Building2,
    FileText,
    Hash,
    Ticket
} from "lucide-react";

interface Queue {
    queueId: number;
    queueName: string;
    description: string;
    departmentId: number;
    departmentName: string;
    active: boolean;
}

function QueueManagement() {
    const [queues, setQueues] = useState<Queue[]>([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [formData, setFormData] = useState({
        queueName: "",
        description: "",
        departmentId: "",
        departmentName: ""
    });

    const departments = [
        { departmentId: 1, departmentName: "Examination Cell" },
        { departmentId: 2, departmentName: "Administration" },
        { departmentId: 3, departmentName: "Accounts" },
        { departmentId: 4, departmentName: "Library" },
        { departmentId: 5, departmentName: "Academic Affairs" },
        { departmentId: 6, departmentName: "Student Services" }
    ];

    const filteredQueues = queues.filter((queue) =>
        `${queue.queueName} ${queue.departmentName} ${queue.description}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const activeCount = queues.filter((queue) => queue.active).length;
    const inactiveCount = queues.length - activeCount;

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        if (name === "departmentId") {
            const selectedDepartment = departments.find(
                (department) => department.departmentId === Number(value)
            );

            setFormData((previous) => ({
                ...previous,
                departmentId: value,
                departmentName: selectedDepartment?.departmentName ?? ""
            }));

            return;
        }

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            queueName: "",
            description: "",
            departmentId: "",
            departmentName: ""
        });

        setEditingId(null);
        setShowForm(false);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (editingId !== null) {
            setQueues((previous) =>
                previous.map((queue) =>
                    queue.queueId === editingId
                        ? {
                            ...queue,
                            queueName: formData.queueName.trim(),
                            description: formData.description.trim(),
                            departmentId: Number(formData.departmentId),
                            departmentName: formData.departmentName
                        }
                        : queue
                )
            );
        } else {
            const newQueue: Queue = {
                queueId: Date.now(),
                queueName: formData.queueName.trim(),
                description: formData.description.trim(),
                departmentId: Number(formData.departmentId),
                departmentName: formData.departmentName,
                active: true
            };

            setQueues((previous) => [...previous, newQueue]);
        }

        resetForm();
    };

    const handleEdit = (queue: Queue) => {
        setFormData({
            queueName: queue.queueName,
            description: queue.description,
            departmentId: String(queue.departmentId),
            departmentName: queue.departmentName
        });

        setEditingId(queue.queueId);
        setShowForm(true);
    };

    const toggleStatus = (queueId: number) => {
        setQueues((previous) =>
            previous.map((queue) =>
                queue.queueId === queueId
                    ? { ...queue, active: !queue.active }
                    : queue
            )
        );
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
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                    <Plus size={18} />
                    Create Queue
                </button>

            </header>

            <main className="space-y-7 p-5 sm:p-7 lg:p-10">

                {/* STATISTICS */}
                <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                    <StatCard
                        title="Total Queues"
                        value={queues.length}
                        icon={<Layers size={23} />}
                        color="bg-blue-50 text-blue-600"
                    />

                    <StatCard
                        title="Active Queues"
                        value={activeCount}
                        icon={<Ticket size={23} />}
                        color="bg-green-50 text-green-600"
                    />

                    <StatCard
                        title="Inactive Queues"
                        value={inactiveCount}
                        icon={<Power size={23} />}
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
                    {filteredQueues.length === 0 ? (

                        <div className="px-5 py-16 text-center">

                            <Layers
                                size={42}
                                className="mx-auto text-slate-300"
                            />

                            <h3 className="mt-4 font-semibold text-slate-700">
                                No queues found
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Create a queue to get started.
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
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    queue.active
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-red-50 text-red-700"
                                                }`}>
                                                    {queue.active ? "Active" : "Inactive"}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">

                                                <div className="flex items-center gap-2">

                                                    <button
                                                        onClick={() => handleEdit(queue)}
                                                        title="Edit queue"
                                                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                                                    >
                                                        <Edit size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() => toggleStatus(queue.queueId)}
                                                        title={queue.active ? "Deactivate" : "Activate"}
                                                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                                                    >
                                                        <Power size={17} />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

            {/* CREATE / EDIT MODAL */}
            {showForm && (

                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="my-8 w-full max-w-lg rounded-2xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-slate-200 p-5">

                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {editingId !== null
                                        ? "Edit Queue"
                                        : "Create Queue"
                                    }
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

                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <FileText size={17} />
                                    Description
                                </label>

                                <textarea
                                    name="description"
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
                                    className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                                >
                                    {editingId !== null
                                        ? "Save Changes"
                                        : "Create Queue"
                                    }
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
