
import { useEffect, useState, type ReactNode } from "react";

import {
  Ticket,
  Clock,
  Users,
  CalendarDays,
  MapPin,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  XCircle,
  X,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
  getMyTickets,
  cancelMyTicket,
  type QueueTicket,
} from "../services/queueService";

type TabType = "All" | "Active" | "Completed";

function MyTickets() {
  const [tickets, setTickets] = useState<QueueTicket[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancelTicketId, setCancelTicketId] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyTickets();

      const sortedTickets = [...data].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

      setTickets(sortedTickets);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Failed to load your tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  // CONFIRM TICKET CANCELLATION
  const handleCancelTicket = async () => {
    if (cancelTicketId === null) return;

    try {
      setCancelling(true);
      setCancelError("");

      await cancelMyTicket(cancelTicketId);

      setCancelTicketId(null);

      await loadTickets();
    } catch (err: any) {
      setCancelError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Failed to cancel ticket."
      );
    } finally {
      setCancelling(false);
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const status = ticket.status.toUpperCase();

    if (activeTab === "Active") {
      return status === "WAITING" || status === "SERVING";
    }

    if (activeTab === "Completed") {
      return status === "COMPLETED";
    }

    return true;
  });

  const activeCount = tickets.filter(
    (ticket) =>
      ticket.status.toUpperCase() === "WAITING" ||
      ticket.status.toUpperCase() === "SERVING"
  ).length;

  const completedCount = tickets.filter(
    (ticket) => ticket.status.toUpperCase() === "COMPLETED"
  ).length;

  const formatDateTime = (dateValue: string) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status.toUpperCase()) {
      case "WAITING":
        return "bg-amber-100 text-amber-700";

      case "SERVING":
        return "bg-green-100 text-green-700";

      case "COMPLETED":
        return "bg-slate-100 text-slate-600";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      case "SKIPPED":
        return "bg-orange-100 text-orange-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const formatStatus = (status: string) => {
    return status.charAt(0) + status.slice(1).toLowerCase();
  };

  return (
    <div className="flex min-h-screen bg-slate-50">

      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <main className="flex-1 min-w-0">
        <Header />

        <div className="p-4 sm:p-6 lg:p-8">

          {/* HEADING */}
          <div className="mb-8 flex flex-wrap justify-between items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                My Tickets
              </h1>

              <p className="text-sm text-gray-500 mt-2">
                Track and manage all your queue tickets.
              </p>
            </div>

            <button
              onClick={loadTickets}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* STATISTICS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

            <StatCard
              title="Total Tickets"
              value={tickets.length.toString()}
              icon={<Ticket size={21} />}
            />

            <StatCard
              title="Active Tickets"
              value={activeCount.toString()}
              icon={<Clock size={21} />}
            />

            <StatCard
              title="Completed"
              value={completedCount.toString()}
              icon={<CheckCircle2 size={21} />}
            />

          </div>

          {/* TICKET LIST */}
          <div className="bg-white border border-gray-200 rounded-xl">

            <div className="p-5 sm:p-6 border-b border-gray-100">

              <h2 className="text-lg font-semibold text-gray-800">
                Your Queue Tickets
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                View the latest information about your tickets.
              </p>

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

            <div className="p-5 sm:p-6 space-y-5">

              {loading && (
                <div className="text-center py-12">
                  <RefreshCw
                    size={32}
                    className="mx-auto text-blue-600 animate-spin"
                  />

                  <p className="text-sm text-gray-500 mt-4">
                    Loading your tickets...
                  </p>
                </div>
              )}

              {!loading && error && (
                <div className="text-center py-12">
                  <AlertCircle
                    size={36}
                    className="mx-auto text-red-400"
                  />

                  <h3 className="font-semibold text-gray-800 mt-4">
                    Unable to load tickets
                  </h3>

                  <p className="text-sm text-red-500 mt-2">
                    {error}
                  </p>

                  <button
                    onClick={loadTickets}
                    className="mt-5 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {!loading && !error && filteredTickets.map((ticket) => (

                <div
                  key={ticket.ticketId}
                  className="border border-gray-200 rounded-xl p-5 hover:border-blue-200 transition"
                >

                  {/* TICKET HEADER */}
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
                          {ticket.queueName}
                        </p>
                      </div>

                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(ticket.status)}`}
                    >
                      {formatStatus(ticket.status)}
                    </span>

                  </div>

                  {/* QUEUE DETAILS */}
                  <div className="flex items-center gap-2 mt-5 text-sm text-gray-600">
                    <MapPin size={16} className="text-gray-400" />
                    {ticket.queueName}
                  </div>

                  {/* TICKET INFORMATION */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">

                    <InfoItem
                      icon={<CalendarDays size={16} />}
                      label="Date & Time"
                      value={formatDateTime(ticket.createdAt)}
                    />

                    <InfoItem
                      icon={<Users size={16} />}
                      label="Your Position"
                      value={ticket.position.toString()}
                    />

                    <InfoItem
                      icon={<Users size={16} />}
                      label="People Ahead"
                      value={Math.max(ticket.position - 1, 0).toString()}
                    />

                    <InfoItem
                      icon={<Clock size={16} />}
                      label="Estimated Wait"
                      value="Not available"
                    />

                  </div>

                  {/* CANCEL BUTTON */}
                  {ticket.status.toUpperCase() === "WAITING" && (
                    <div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">

                      <button
                        onClick={() => {
                          setCancelTicketId(ticket.ticketId);
                          setCancelError("");
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition"
                      >
                        <XCircle size={16} />
                        Cancel Ticket
                      </button>

                    </div>
                  )}

                </div>

              ))}

              {/* EMPTY STATE */}
              {!loading && !error && filteredTickets.length === 0 && (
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

      {/* CANCELLATION CONFIRMATION MODAL */}
      {cancelTicketId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">

            <div className="flex items-center justify-between mb-5">

              <div className="flex items-center gap-3">
                <div className="bg-red-50 text-red-600 p-3 rounded-xl">
                  <AlertCircle size={22} />
                </div>

                <h2 className="text-lg font-bold text-gray-800">
                  Cancel Ticket?
                </h2>
              </div>

              <button
                onClick={() => {
                  if (!cancelling) {
                    setCancelTicketId(null);
                    setCancelError("");
                  }
                }}
                disabled={cancelling}
                className="text-gray-400 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>

            </div>

            <p className="text-sm text-gray-600 leading-6">
              Are you sure you want to cancel this ticket?
              This action cannot be undone.
            </p>

            {cancelError && (
              <p className="mt-4 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {cancelError}
              </p>
            )}

            <div className="flex justify-end gap-3 mt-7">

              <button
                onClick={() => {
                  setCancelTicketId(null);
                  setCancelError("");
                }}
                disabled={cancelling}
                className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Ticket
              </button>

              <button
                onClick={handleCancelTicket}
                disabled={cancelling}
                className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {cancelling && (
                  <RefreshCw size={15} className="animate-spin" />
                )}

                {cancelling ? "Cancelling..." : "Yes, Cancel"}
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
  icon: ReactNode;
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
  icon: ReactNode;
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
