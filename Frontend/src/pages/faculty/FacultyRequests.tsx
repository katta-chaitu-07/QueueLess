
import { useState } from "react";
import {
    FileText,
    Search,
    RefreshCw,
    Clock,
    CheckCircle,
    XCircle,
    Inbox
} from "lucide-react";

import FacultySidebar from "../../components/FacultySidebar";
import FacultyHeader from "../../components/FacultyHeader";

type RequestStatus = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

function FacultyRequests() {

    const [activeFilter, setActiveFilter] =
        useState<RequestStatus>("ALL");

    const [searchTerm, setSearchTerm] = useState("");

    const filters: RequestStatus[] = [
        "ALL",
        "PENDING",
        "APPROVED",
        "REJECTED"
    ];

    return (
        <div className="flex min-h-screen bg-gray-100">

            <FacultySidebar />

            <div className="flex-1 min-w-0">

                <FacultyHeader />

                <main className="p-6 lg:p-8">

                    {/* PAGE HEADER */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">

                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">
                                Student Requests
                            </h1>

                            <p className="text-gray-500 mt-1">
                                Manage and review student service requests.
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setActiveFilter("ALL");
                            }}
                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                        >
                            <RefreshCw size={17} />
                            Reset Filters
                        </button>

                    </div>

                    {/* STATISTICS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                        <StatCard
                            title="Total Requests"
                            value="--"
                            icon={<FileText size={22} />}
                            color="blue"
                        />

                        <StatCard
                            title="Pending"
                            value="--"
                            icon={<Clock size={22} />}
                            color="orange"
                        />

                        <StatCard
                            title="Approved"
                            value="--"
                            icon={<CheckCircle size={22} />}
                            color="green"
                        />

                        <StatCard
                            title="Rejected"
                            value="--"
                            icon={<XCircle size={22} />}
                            color="red"
                        />

                    </div>

                    {/* REQUEST MANAGEMENT */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">

                        <div className="p-5 border-b border-gray-200">

                            <h2 className="text-lg font-semibold text-gray-800">
                                Request Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Review incoming student service requests.
                            </p>

                        </div>

                        {/* SEARCH AND FILTER */}
                        <div className="p-5 flex flex-col lg:flex-row gap-4 justify-between">

                            <div className="relative w-full lg:max-w-sm">

                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    placeholder="Search student or request..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                                />

                            </div>

                            <div className="flex flex-wrap gap-2">

                                {filters.map((filter) => (

                                    <button
                                        key={filter}
                                        onClick={() => setActiveFilter(filter)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                                            activeFilter === filter
                                                ? "bg-blue-600 text-white"
                                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }`}
                                    >
                                        {filter}
                                    </button>

                                ))}

                            </div>

                        </div>

                        {/* EMPTY STATE */}
                        <div className="py-16 px-5 text-center border-t border-gray-100">

                            <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 flex items-center justify-center mb-4">

                                <Inbox
                                    size={30}
                                    className="text-blue-500"
                                />

                            </div>

                            <h3 className="text-lg font-semibold text-gray-800">
                                No requests loaded
                            </h3>

                            <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
                                Student service requests will appear here
                                once the request management backend is connected.
                            </p>

                        </div>

                    </div>

                </main>

            </div>

        </div>
    );
}

interface StatCardProps {
    title: string;
    value: string;
    icon: React.ReactNode;
    color: "blue" | "orange" | "green" | "red";
}

function StatCard({
    title,
    value,
    icon,
    color
}: StatCardProps) {

    const colors = {
        blue: "bg-blue-50 text-blue-600",
        orange: "bg-orange-50 text-orange-600",
        green: "bg-green-50 text-green-600",
        red: "bg-red-50 text-red-600"
    };

    return (
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">

            <div className="flex justify-between items-center">

                <div>
                    <p className="text-sm text-gray-500">
                        {title}
                    </p>

                    <h3 className="text-2xl font-bold text-gray-800 mt-2">
                        {value}
                    </h3>
                </div>

                <div className={`p-3 rounded-lg ${colors[color]}`}>
                    {icon}
                </div>

            </div>

        </div>
    );
}

export default FacultyRequests;
