
import { useCallback, useEffect, useState } from "react";
import {
    Building2,
    Plus,
    Search,
    Edit,
    Power,
    X,
    FileText,
    Users
} from "lucide-react";

import {
    getAllDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    type Department
} from "../../services/departmentService";

function DepartmentManagement() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        departmentName: "",
        description: ""
    });

    const loadDepartments = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllDepartments();
            setDepartments(data);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to load departments."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadDepartments();
    }, [loadDepartments]);

    const filteredDepartments = departments.filter((department) =>
        `${department.departmentName} ${department.description ?? ""}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const activeCount = departments.filter(
        (department) => department.active
    ).length;

    const inactiveCount = departments.length - activeCount;

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            departmentName: "",
            description: ""
        });

        setEditingId(null);
        setShowForm(false);
        setError("");
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            const request = {
                departmentName: formData.departmentName.trim(),
                description: formData.description.trim()
            };

            if (editingId !== null) {
                await updateDepartment(editingId, request);
            } else {
                await createDepartment(request);
            }

            resetForm();
            await loadDepartments();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to save department."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (department: Department) => {
        setFormData({
            departmentName: department.departmentName,
            description: department.description ?? ""
        });

        setEditingId(department.departmentId);
        setError("");
        setShowForm(true);
    };

    const handleDelete = async (department: Department) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${department.departmentName}?`
        );

        if (!confirmed) return;

        try {
            setError("");

            await deleteDepartment(department.departmentId);
            await loadDepartments();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to deactivate department."
            );
        }
    };

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 lg:px-10">
                <div>
                    <h1 className="text-xl font-bold text-slate-800">
                        Department Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Create and manage university departments.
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
                    Add Department
                </button>
            </header>

            <main className="space-y-7 p-5 sm:p-7 lg:p-10">
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <StatCard
                        title="Total Active Departments"
                        value={departments.length}
                        icon={<Building2 size={23} />}
                        color="bg-blue-50 text-blue-600"
                    />

                    <StatCard
                        title="Active Departments"
                        value={activeCount}
                        icon={<Users size={23} />}
                        color="bg-green-50 text-green-600"
                    />

                    <StatCard
                        title="Inactive Departments"
                        value={inactiveCount}
                        icon={<Power size={23} />}
                        color="bg-orange-50 text-orange-600"
                    />
                </section>

                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-5">
                        <h2 className="text-lg font-bold text-slate-800">
                            All Departments
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            View and maintain department information.
                        </p>
                    </div>

                    <div className="border-b border-slate-100 p-5">
                        <div className="relative max-w-md">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="text"
                                placeholder="Search departments..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {loading ? (
                        <div className="px-5 py-16 text-center text-sm text-slate-500">
                            Loading departments...
                        </div>
                    ) : filteredDepartments.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <Building2
                                size={42}
                                className="mx-auto text-slate-300"
                            />
                            <h3 className="mt-4 font-semibold text-slate-700">
                                No departments found
                            </h3>
                            <p className="mt-2 text-sm text-slate-500">
                                Add a department to get started.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">Department ID</th>
                                        <th className="px-5 py-4">Department Name</th>
                                        <th className="px-5 py-4">Description</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredDepartments.map((department) => (
                                        <tr
                                            key={department.departmentId}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-5 py-4 font-medium text-slate-600">
                                                #{department.departmentId}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                                                        <Building2 size={19} />
                                                    </div>
                                                    <span className="font-semibold text-slate-800">
                                                        {department.departmentName}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="max-w-xs px-5 py-4 text-slate-500">
                                                {department.description || "No description"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                    Active
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleEdit(department)}
                                                        title="Edit department"
                                                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                                                    >
                                                        <Edit size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(department)}
                                                        title="Deactivate department"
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

            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-8 w-full max-w-lg rounded-2xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-200 p-5">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {editingId !== null
                                        ? "Edit Department"
                                        : "Create Department"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter department information.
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
                                    <Building2 size={17} />
                                    Department Name
                                </label>

                                <input
                                    required
                                    maxLength={100}
                                    name="departmentName"
                                    value={formData.departmentName}
                                    onChange={handleChange}
                                    placeholder="Enter department name"
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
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
                                    maxLength={500}
                                    rows={4}
                                    placeholder="Describe the department..."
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
                                    disabled={saving}
                                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId !== null
                                            ? "Save Changes"
                                            : "Create Department"}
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

export default DepartmentManagement;
