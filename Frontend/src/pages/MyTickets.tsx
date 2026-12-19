
import { useState } from "react";

import {
  Ticket,
  Clock,
  Users,
  CalendarDays,
  MapPin,
  XCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

interface TicketData {
  id: number;
  ticketNumber: string;
  department: string;
  service: string;
  date: string;
  time: string;
  position: number;
  peopleAhead: number;
  estimatedWait: string;
  status: "Waiting" | "Serving" | "Completed";
}

const initialTickets: TicketData[] = [
  {
    id: 1,
    ticketNumber: "QT-1024",
    department: "Student Services",
    service: "Bonafide Certificate",
    date: "19 Dec 2026",
    time: "10:30 AM",
    position: 6,
    peopleAhead: 5,
    estimatedWait: "15 min",
    status: "Waiting",
  },
  {
    id: 2,
    ticketNumber: "QT-1025",
    department: "Examination Cell",
    service: "Hall Ticket Enquiry",
    date: "19 Dec 2026",
    time: "11:00 AM",
    position: 1,
    peopleAhead: 0,
    estimatedWait: "Serving now",
    status: "Serving",
  },
  {
    id: 3,
    ticketNumber: "QT-0980",
    department: "Accounts Department",
    service: "Fee Receipt",
    date: "17 Dec 2026",
    time: "02:00 PM",
    position: 0,
    peopleAhead: 0,
    estimatedWait: "Completed",
    status: "Completed",
  },
];

function MyTickets() {
  const [tickets, setTickets] = useState(initialTickets);

  const [activeTab, setActiveTab] = useState<
    "All" | "Active" | "Completed"
  >("All");

  const [cancelTicketId, setCancelTicketId] = useState<number | null>(null);

  const filteredTickets = tickets.filter((ticket) => {
    if (activeTab === "Active") {
      return ticket.status === "Waiting" || ticket.status === "Serving";
    }

    if (activeTab === "Completed") {
      return ticket.status === "Completed";
    }

    return true;
  });

  const handleCancel = () => {
    if (cancelTicketId === null) return;

    setTickets((previousTickets) =>
      previousTickets.filter((ticket) => ticket.id !== cancelTicketId)
    );

    setCancelTicketId(null);
  };

  const getStatusStyle = (status: TicketData["status"]) => {
    switch (status) {
      case "Waiting":
        return "bg-amber-100 text-amber-700";

      case "Serving":
        return "bg-green-100 text-green-700";

      case "Completed":
        return "bg-slate-100 text-slate-600";
    }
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

          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-800">
              My Tickets
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              Track and manage all your queue tickets.
            </p>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

            <StatCard
              title="Total Tickets"
              value={tickets.length.toString()}
              icon={<Ticket size={21} />}
            />

            <StatCard
              title="Active Tickets"
              value={tickets.filter(
                (ticket) =>
                  ticket.status === "Waiting" ||
                  ticket.status === "Serving"
              ).length.toString()}
              icon={<Clock size={21} />}
            />

            <StatCard
              title="Completed"
              value={tickets.filter(
                (ticket) => ticket.status === "Completed"
              ).length.toString()}
              icon={<CheckCircle2 size={21} />}
            />

          </div>

          {/* Ticket list */}
          <div className="bg-white border border-gray-200 rounded-xl">

            <div className="p-5 sm:p-6 border-b border-gray-100">

              <h2 className="text-lg font-semibold text-gray-800">
                Your Queue Tickets
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                View the latest information about your tickets.
              </p>

              {/* Tabs */}
              <div className="flex gap-5 mt-6 overflow-x-auto">

                {(["All", "Active", "Completed"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 text-sm font-medium whitespace-nowrap border-b-2 transition ${
                      activeTab === tab
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {tab}
                  </button>
                ))}

              </div>

            </div>

            {/* Tickets */}
            <div className="p-5 sm:p-6 space-y-5">

              {filteredTickets.map((ticket) => (

                <div
                  key={ticket.id}
                  className="border border-gray-200 rounded-xl p-5 hover:border-blue-200 transition"
                >

                  {/* Ticket header */}
                  <div className="flex flex-wrap justify-between items-start gap-3">

                    <div className="flex items-center gap-3">

                      <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                        <Ticket size={22} />
                      </div>

                      <div>
                        <h3 className="font-bold text-gray-800">
                          {ticket.ticketNumber}
                        </h3>

                        <p className="text-xs text-gray-500 mt-1">
                          {ticket.service}
                        </p>
                      </div>

                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(ticket.status)}`}
                    >
                      {ticket.status}
                    </span>

                  </div>

                  {/* Department */}
                  <div className="flex items-center gap-2 mt-5 text-sm text-gray-600">
                    <MapPin size={16} className="text-gray-400" />
                    {ticket.department}
                  </div>

                  {/* Ticket information */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">

                    <InfoItem
                      icon={<CalendarDays size={16} />}
                      label="Date & Time"
                      value={`${ticket.date}, ${ticket.time}`}
                    />

                    <InfoItem
                      icon={<Users size={16} />}
                      label="Your Position"
                      value={ticket.position.toString()}
                    />

                    <InfoItem
                      icon={<Users size={16} />}
                      label="People Ahead"
                      value={ticket.peopleAhead.toString()}
                    />

                    <InfoItem
                      icon={<Clock size={16} />}
                      label="Estimated Wait"
                      value={ticket.estimatedWait}
                    />

                  </div>

                  {/* Cancel button */}
                  {(ticket.status === "Waiting" ||
                    ticket.status === "Serving") && (

                    <div className="flex justify-end mt-5 pt-4 border-t border-gray-100">

                      <button
                        onClick={() => setCancelTicketId(ticket.id)}
                        className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700"
                      >
                        <XCircle size={17} />
                        Cancel Ticket
                      </button>

                    </div>

                  )}

                </div>

              ))}

              {/* Empty state */}
              {filteredTickets.length === 0 && (
                <div className="text-center py-12">

                  <AlertCircle
                    size={36}
                    className="mx-auto text-gray-300"
                  />

                  <h3 className="font-semibold text-gray-800 mt-4">
                    No tickets found
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    You don't have any tickets in this category.
                  </p>

                </div>
              )}

            </div>

          </div>

        </div>

      </main>

      {/* Cancel confirmation */}
      {cancelTicketId !== null && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl p-7 w-full max-w-md shadow-xl">

            <div className="bg-red-50 text-red-600 w-14 h-14 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle size={30} />
            </div>

            <h2 className="text-xl font-bold text-gray-800 text-center mt-5">
              Cancel Ticket?
            </h2>

            <p className="text-sm text-gray-500 text-center mt-2">
              Are you sure you want to cancel this ticket?
            </p>

            <div className="flex gap-3 mt-7">

              <button
                onClick={() => setCancelTicketId(null)}
                className="flex-1 border border-gray-200 text-gray-600 font-medium py-3 rounded-lg hover:bg-gray-50"
              >
                Keep Ticket
              </button>

              <button
                onClick={handleCancel}
                className="flex-1 bg-red-600 text-white font-medium py-3 rounded-lg hover:bg-red-700"
              >
                Confirm Cancel
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
}

function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>

        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
          {icon}
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mt-4">
        {value}
      </h2>

    </div>
  );
}

interface InfoItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoItem({ icon, label, value }: InfoItemProps) {
  return (
    <div>
      <div className="flex items-center gap-2 text-gray-400">
        {icon}
        <span className="text-xs">{label}</span>
      </div>

      <p className="text-sm font-semibold text-gray-800 mt-2">
        {value}
      </p>
    </div>
  );
}

export default MyTickets;
