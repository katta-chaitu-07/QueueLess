
import { useState } from "react";
import {
    Users,
    Plus,
    Search,
    Edit,
    UserCheck,
    UserX,
    X,
    Building2,
    Mail,
    Phone,
    Hash
} from "lucide-react";

import { useNavigate } from "react-router-dom";

interface Faculty {
    id: number;
    facultyId: string;
    fullName: string;
    email: string;
    phone: string;
    department: string;
    active: boolean;
}

function FacultyManagement() {
    const navigate = useNavigate();

    const [searchTerm, setSearchTerm] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [faculties, setFaculties] = useState<Faculty[]>([]);

    const [formData, setFormData] = useState({
        facultyId: "",
        fullName: "",
        email: "",
        phone: "",
        password: "",
        department: ""
    });

    const [editingId, setEditingId] = useState<number | null>(null);

    const departments = [
        "Administration",
        "Examination Cell",
        "Accounts",
        "Library",
        "Academic Affairs",
        "Student Services"
    ];

    const filteredFaculties = faculties.filter((faculty) =>
        `${faculty.fullName} ${faculty.facultyId} ${faculty.email} ${faculty.department}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            facultyId: "",
            fullName: "",
            email: "",
            phone: "",
            password: "",
            department: ""
        });

        setEditingId(null);
        setShowForm(false);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (editingId !== null) {
            setFaculties((previous) =>
                previous.map((faculty) =>
                    faculty.id === editingId
                        ? {
                            ...faculty,
                            facultyId: formData.facultyId,
                            fullName: formData.fullName,
                            email: formData.email,
                            phone: formData.phone,
                            department: formData.department
                        }
                        : faculty
                )
            );
        } else {
            const newFaculty: Faculty = {
                id: Date.now(),
                facultyId: formData.facultyId,
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                department: formData.department,
                active: true
            };

            setFaculties((previous) => [
                ...previous,
                newFaculty
            ]);
        }

        resetForm();
    };

    const handleEdit = (faculty: Faculty) => {
        setFormData({
            facultyId: faculty.facultyId,
            fullName: faculty.fullName,
            email: faculty.email,
            phone: faculty.phone,
            password: "",
            department: faculty.department
        });

        setEditingId(faculty.id);
        setShowForm(true);
    };

    const toggleFacultyStatus = (id: number) => {
        setFaculties((previous) =>
            previous.map((faculty) =>
                faculty.id === id
                    ? { ...faculty, active: !faculty.active }
                    : faculty
            )
        );
    };

    const activeCount = faculties.filter(
        (faculty) => faculty.active
    ).length;

    const inactiveCount = faculties.length - activeCount;

    return (
        <div className="min-h-screen bg-slate-100">

            {/* HEADER */}
            <header className="flex items-center justify-between border-b bg-white px-6 py-5 lg:px-10">
                <div>
                    <h1 className="text-xl font-bold text-slate-800">
                        Faculty Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage faculty accounts and department assignments.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/admin/dashboard")}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    Back to Dashboard
                </button>
            </header>

            <main className="space-y-7 p-5 sm:p-7 lg:p-10">

                {/* STATISTICS */}
                <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                    <StatCard
                        title="Total Faculty"
                        value={faculties.length}
                        icon={<Users size={23} />}
                        color="bg-blue-50 text-blue-600"
                    />

                    <StatCard
                        title="Active Faculty"
                        value={activeCount}
                        icon={<UserCheck size={23} />}
                        color="bg-green-50 text-green-600"
                    />

                    <StatCard
                        title="Inactive Faculty"
                        value={inactiveCount}
                        icon={<UserX size={23} />}
                        color="bg-red-50 text-red-600"
                    />

                </section>

                {/* FACULTY LIST */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Faculty Members
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                View and manage registered faculty.
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                setEditingId(null);
                                setShowForm(true);
                            }}
                            className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                            <Plus size={18} />
                            Add Faculty
                        </button>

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
                                placeholder="Search faculty..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                            />
                        </div>

                    </div>

                    {/* TABLE */}
                    {filteredFaculties.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <Users
                                size={42}
                                className="mx-auto text-slate-300"
                            />

                            <h3 className="mt-4 font-semibold text-slate-700">
                                No faculty members found
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Add faculty members to manage their accounts here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">

                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">Faculty</th>
                                        <th className="px-5 py-4">Faculty ID</th>
                                        <th className="px-5 py-4">Department</th>
                                        <th className="px-5 py-4">Contact</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredFaculties.map((faculty) => (
                                        <tr
                                            key={faculty.id}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800">
                                                    {faculty.fullName}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    {faculty.email}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 font-medium text-slate-700">
                                                {faculty.facultyId}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {faculty.department}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {faculty.phone}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    faculty.active
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-red-50 text-red-700"
                                                }`}>
                                                    {faculty.active ? "Active" : "Inactive"}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">

                                                    <button
                                                        onClick={() => handleEdit(faculty)}
                                                        title="Edit faculty"
                                                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                                                    >
                                                        <Edit size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() => toggleFacultyStatus(faculty.id)}
                                                        title={faculty.active ? "Deactivate" : "Activate"}
                                                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                                                    >
                                                        {faculty.active
                                                            ? <UserX size={17} />
                                                            : <UserCheck size={17} />
                                                        }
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

            {/* ADD / EDIT FORM */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-slate-200 p-5">

                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {editingId !== null
                                        ? "Edit Faculty"
                                        : "Register Faculty"
                                    }
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Enter faculty account information.
                                </p>
                            </div>

                            <button
                                onClick={resetForm}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4 p-5">

                            <FormField label="Faculty ID" icon={<Hash size={17} />}>
                                <input
                                    required
                                    name="facultyId"
                                    value={formData.facultyId}
                                    onChange={handleInputChange}
                                    placeholder="Enter faculty ID"
                                    className="form-input"
                                />
                            </FormField>

                            <FormField label="Full Name" icon={<Users size={17} />}>
                                <input
                                    required
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    placeholder="Enter full name"
                                    className="form-input"
                                />
                            </FormField>

                            <FormField label="Email Address" icon={<Mail size={17} />}>
                                <input
                                    required
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="faculty@example.com"
                                    className="form-input"
                                />
                            </FormField>

                            <FormField label="Phone Number" icon={<Phone size={17} />}>
                                <input
                                    required
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="Enter phone number"
                                    className="form-input"
                                />
                            </FormField>

                            {editingId === null && (
                                <FormField label="Password" icon={<Hash size={17} />}>
                                    <input
                                        required
                                        type="password"
                                        minLength={8}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        placeholder="Create temporary password"
                                        className="form-input"
                                    />
                                </FormField>
                            )}

                            <FormField label="Department" icon={<Building2 size={17} />}>
                                <select
                                    required
                                    name="department"
                                    value={formData.department}
                                    onChange={handleInputChange}
                                    className="form-input"
                                >
                                    <option value="">Select department</option>

                                    {departments.map((department) => (
                                        <option key={department} value={department}>
                                            {department}
                                        </option>
                                    ))}
                                </select>
                            </FormField>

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
                                        : "Register Faculty"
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

interface FormFieldProps {
    label: string;
    icon: React.ReactNode;
    children: React.ReactNode;
}

function FormField({ label, icon, children }: FormFieldProps) {
    return (
        <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                {icon}
                {label}
            </label>

            {children}
        </div>
    );
}

export default FacultyManagement;
