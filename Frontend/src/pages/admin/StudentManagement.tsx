
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Search,
    Users,
    UserCheck,
    UserX,
    Mail,
    Phone,
} from "lucide-react";

import {
    getAllStudents,
    type Student,
} from "../../services/studentService";

function StudentManagement() {
    const navigate = useNavigate();

    const [students, setStudents] = useState<Student[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchStudents = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllStudents();
            setStudents(data);
        } catch (err: any) {
            console.error("Failed to load students:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load student records. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const filteredStudents = useMemo(() => {
        return students.filter((student) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                student.fullName.toLowerCase().includes(search) ||
                student.collegePin.toLowerCase().includes(search) ||
                student.email.toLowerCase().includes(search) ||
                (student.phone || "").toLowerCase().includes(search);

            const matchesStatus =
                selectedStatus === "ALL" ||
                (selectedStatus === "ACTIVE" && student.active) ||
                (selectedStatus === "INACTIVE" && !student.active);

            return matchesSearch && matchesStatus;
        });
    }, [students, searchTerm, selectedStatus]);

    const activeCount = students.filter(
        (student) => student.active
    ).length;

    const inactiveCount = students.length - activeCount;

    return (
        <div className="min-h-screen bg-gray-100">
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
                            Student Management
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            View and monitor registered students
                        </p>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Total Students</p>
                            <Users className="text-blue-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {students.length}
                        </h2>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Active Students</p>
                            <UserCheck className="text-green-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {activeCount}
                        </h2>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-500">Inactive Students</p>
                            <UserX className="text-red-600" />
                        </div>
                        <h2 className="text-3xl font-bold mt-3 text-gray-800">
                            {inactiveCount}
                        </h2>
                    </div>
                </div>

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
                                placeholder="Search by name, college PIN, email or phone..."
                                className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="ALL">All Students</option>
                            <option value="ACTIVE">Active Students</option>
                            <option value="INACTIVE">Inactive Students</option>
                        </select>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-5 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-800">
                            Registered Students
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Showing {filteredStudents.length} students
                        </p>
                    </div>

                    {loading ? (
                        <div className="text-center py-14 text-gray-500">
                            Loading student records...
                        </div>
                    ) : error ? (
                        <div className="text-center py-14">
                            <p className="text-red-600 mb-4">{error}</p>
                            <button
                                onClick={fetchStudents}
                                className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                            >
                                Retry
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-600 text-sm">
                                    <tr>
                                        <th className="px-5 py-4">Student</th>
                                        <th className="px-5 py-4">College PIN</th>
                                        <th className="px-5 py-4">Email</th>
                                        <th className="px-5 py-4">Phone</th>
                                        <th className="px-5 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {filteredStudents.map((student) => (
                                        <tr
                                            key={student.collegePin}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4 font-medium text-gray-800">
                                                {student.fullName}
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {student.collegePin}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Mail size={15} />
                                                    {student.email}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone size={15} />
                                                    {student.phone || "Not provided"}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                        student.active
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-red-100 text-red-700"
                                                    }`}
                                                >
                                                    {student.active ? "ACTIVE" : "INACTIVE"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredStudents.length === 0 && (
                                <div className="text-center py-14">
                                    <Users
                                        size={42}
                                        className="mx-auto text-gray-300 mb-3"
                                    />
                                    <h3 className="text-gray-700 font-semibold">
                                        No students found
                                    </h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Registered students will appear here.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default StudentManagement;
