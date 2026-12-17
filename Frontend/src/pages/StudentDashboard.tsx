
import type { ReactNode } from "react";

import {
  Clock,
  Users,
  Ticket,
  CalendarCheck,
  ArrowRight,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: ReactNode;
}

function StudentDashboard() {
  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* Sidebar - visible on desktop */}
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
              Student Dashboard
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Manage your queues and appointments in one place.
            </p>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

            <StatCard
              title="Active Tickets"
              value="02"
              description="Currently active"
              icon={<Ticket size={22} />}
            />

            <StatCard
              title="People Ahead"
              value="05"
              description="In your current queue"
              icon={<Users size={22} />}
            />

            <StatCard
              title="Estimated Wait"
              value="15 min"
              description="Based on queue activity"
              icon={<Clock size={22} />}
            />

            <StatCard
              title="Appointments"
              value="03"
              description="Upcoming appointments"
              icon={<CalendarCheck size={22} />}
            />

          </div>

          {/* Queue and quick actions */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">

            {/* Active queue */}
            <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 p-5 sm:p-6">

              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Your Active Queue
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Track your current queue status.
                  </p>
                </div>

                <span className="text-xs font-medium bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  Active
                </span>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 sm:p-5">

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">

                  <div>
                    <p className="text-sm text-gray-500">
                      Queue Name
                    </p>

                    <h3 className="text-lg font-semibold text-gray-800 mt-1">
                      Student Services Queue
                    </h3>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-sm text-gray-500">
                      Ticket Number
                    </p>

                    <h3 className="text-xl font-bold text-blue-700 mt-1">
                      QT-1024
                    </h3>
                  </div>

                </div>

                <div className="grid grid-cols-2 gap-4 mt-8">

                  <div className="bg-white rounded-lg p-4">
                    <p className="text-sm text-gray-500">
                      Your Position
                    </p>

                    <p className="text-2xl font-bold text-gray-800 mt-1">
                      06
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-4">
                    <p className="text-sm text-gray-500">
                      People Ahead
                    </p>

                    <p className="text-2xl font-bold text-gray-800 mt-1">
                      05
                    </p>
                  </div>

                </div>

              </div>

              <button className="flex items-center gap-2 text-blue-600 text-sm font-medium mt-5 hover:text-blue-800">
                View Ticket Details
                <ArrowRight size={16} />
              </button>

            </div>

            {/* Quick actions */}
            <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6">

              <h2 className="text-lg font-semibold text-gray-800">
                Quick Actions
              </h2>

              <p className="text-sm text-gray-500 mt-1 mb-6">
                Common student activities.
              </p>

              <div className="space-y-3">

                <button className="w-full flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition">
                  <span className="text-sm font-medium text-gray-700">
                    Join a Queue
                  </span>

                  <ArrowRight size={17} />
                </button>

                <button className="w-full flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition">
                  <span className="text-sm font-medium text-gray-700">
                    Book Appointment
                  </span>

                  <ArrowRight size={17} />
                </button>

                <button className="w-full flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition">
                  <span className="text-sm font-medium text-gray-700">
                    View My Tickets
                  </span>

                  <ArrowRight size={17} />
                </button>

              </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
}: StatCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {title}
        </p>

        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
          {icon}
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mt-4">
        {value}
      </h2>

      <p className="text-xs text-gray-500 mt-1">
        {description}
      </p>

    </div>
  );
}

export default StudentDashboard;
