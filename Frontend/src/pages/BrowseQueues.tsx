
import { useState } from "react";
import {
  Search,
  Users,
  Clock,
  ArrowRight,
  Building2,
  CheckCircle2,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

interface Department {
  id: number;
  name: string;
  description: string;
  peopleWaiting: number;
  estimatedWait: string;
  status: "Available" | "Busy";
}

const departments: Department[] = [
  {
    id: 1,
    name: "Student Services",
    description: "Student certificates, ID cards and general enquiries.",
    peopleWaiting: 8,
    estimatedWait: "20 min",
    status: "Available",
  },
  {
    id: 2,
    name: "Administration",
    description: "Administrative services and official documentation.",
    peopleWaiting: 12,
    estimatedWait: "30 min",
    status: "Busy",
  },
  {
    id: 3,
    name: "Examination Cell",
    description: "Exam registration, hall tickets and results enquiries.",
    peopleWaiting: 5,
    estimatedWait: "10 min",
    status: "Available",
  },
  {
    id: 4,
    name: "Accounts Department",
    description: "Fee payments, receipts and scholarship enquiries.",
    peopleWaiting: 6,
    estimatedWait: "15 min",
    status: "Available",
  },
  {
    id: 5,
    name: "Academic Section",
    description: "Academic records, transcripts and course enquiries.",
    peopleWaiting: 9,
    estimatedWait: "25 min",
    status: "Busy",
  },
  {
    id: 6,
    name: "Library Services",
    description: "Library membership and other library-related services.",
    peopleWaiting: 3,
    estimatedWait: "5 min",
    status: "Available",
  },
];

function BrowseQueues() {
  const [search, setSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const filteredDepartments = departments.filter((department) =>
    department.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleJoinQueue = (department: Department) => {
    setSelectedDepartment(department);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="flex-1 min-w-0">

        <Header />

        <div className="p-4 sm:p-6 lg:p-8">

          {/* Page heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-800">
              Browse Queues
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              Explore available departments and join a queue.
            </p>
          </div>

          {/* Search */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-8">
            <div className="flex items-center gap-3 bg-slate-50 border border-gray-200 rounded-lg px-4 py-3">
              <Search size={19} className="text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search departments..."
                className="w-full bg-transparent outline-none text-sm text-gray-700"
              />
            </div>
          </div>

          {/* Queue heading */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Available Departments
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                {filteredDepartments.length} departments found
              </p>
            </div>
          </div>

          {/* Department cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

            {filteredDepartments.map((department) => (
              <div
                key={department.id}
                className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-blue-200 transition"
              >

                {/* Card header */}
                <div className="flex items-start justify-between">

                  <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                    <Building2 size={23} />
                  </div>

                  <span
                    className={`text-xs font-medium px-3 py-1 rounded-full ${
                      department.status === "Available"
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {department.status}
                  </span>

                </div>

                {/* Department details */}
                <h3 className="text-lg font-semibold text-gray-800 mt-5">
                  {department.name}
                </h3>

                <p className="text-sm text-gray-500 mt-2 min-h-10">
                  {department.description}
                </p>

                {/* Queue information */}
                <div className="grid grid-cols-2 gap-3 mt-6">

                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Users size={16} />
                      <span className="text-xs">Waiting</span>
                    </div>

                    <p className="text-lg font-bold text-gray-800 mt-2">
                      {department.peopleWaiting}
                    </p>
                  </div>

                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Clock size={16} />
                      <span className="text-xs">Est. Wait</span>
                    </div>

                    <p className="text-lg font-bold text-gray-800 mt-2">
                      {department.estimatedWait}
                    </p>
                  </div>

                </div>

                {/* Join queue */}
                <button
                  onClick={() => handleJoinQueue(department)}
                  className="w-full mt-5 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 rounded-lg transition"
                >
                  Join Queue
                  <ArrowRight size={17} />
                </button>

              </div>
            ))}

          </div>

          {/* Empty state */}
          {filteredDepartments.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
              <Building2 size={35} className="mx-auto text-gray-300" />

              <h3 className="text-lg font-semibold text-gray-800 mt-4">
                No departments found
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Try searching with another department name.
              </p>
            </div>
          )}

        </div>

      </main>

      {/* Join confirmation modal */}
      {selectedDepartment && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl p-7 w-full max-w-md shadow-xl">

            <div className="bg-blue-50 text-blue-600 w-14 h-14 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={30} />
            </div>

            <h2 className="text-xl font-bold text-gray-800 text-center mt-5">
              Join Queue?
            </h2>

            <p className="text-sm text-gray-500 text-center mt-2">
              You selected {selectedDepartment.name}.
              Do you want to continue?
            </p>

            <div className="flex gap-3 mt-7">

              <button
                onClick={() => setSelectedDepartment(null)}
                className="flex-1 border border-gray-200 text-gray-600 font-medium py-3 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  alert(
                    "Queue joining will be enabled after backend integration."
                  );
                  setSelectedDepartment(null);
                }}
                className="flex-1 bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700"
              >
                Confirm
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default BrowseQueues;
