
import { useEffect, useState } from "react";

import {
  Search,
  Users,
  Clock,
  ArrowRight,
  Building2,
  CheckCircle2,
  Ticket,
  X,
  Loader2,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
  getQueues,
  getWaitingCount,
  joinQueue,
  type Queue,
  type QueueTicket,
} from "../services/queueService";

import { getDepartments } from "../services/appointmentService";

interface Department {
  departmentId: number;
  departmentName: string;
  description: string;
  active: boolean;
}

interface QueueDisplay extends Queue {
  departmentName: string;
  waitingCount: number | null;
}

function BrowseQueues() {
  const [search, setSearch] = useState("");

  const [queues, setQueues] = useState<QueueDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedQueue, setSelectedQueue] =
    useState<QueueDisplay | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState<QueueTicket | null>(null);

  // LOAD QUEUES AND DEPARTMENTS
  useEffect(() => {
    const loadQueues = async () => {
      try {
        setLoading(true);
        setError("");

        const [queueData, departmentData] = await Promise.all([
          getQueues(),
          getDepartments(),
        ]);

        const activeQueues = queueData.filter(
          (queue) => queue.active
        );

        const queueDetails = await Promise.all(
          activeQueues.map(async (queue) => {
            const department = departmentData.find(
              (dept: Department) =>
                dept.departmentId === queue.departmentId
            );

            let waitingCount: number | null = null;

            try {
              waitingCount = await getWaitingCount(queue.queueId);
            } catch (err) {
              console.error(
                `Waiting count failed for queue ${queue.queueId}`,
                err
              );
            }

            return {
              ...queue,
              departmentName:
                department?.departmentName ?? "Unknown Department",
              waitingCount,
            };
          })
        );

        setQueues(queueDetails);
      } catch (err: any) {
        console.error("Queue loading error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load queues. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadQueues();
  }, []);

  // SEARCH
  const filteredQueues = queues.filter((queue) => {
    const searchText = search.toLowerCase();

    return (
      queue.queueName.toLowerCase().includes(searchText) ||
      queue.departmentName.toLowerCase().includes(searchText)
    );
  });

  // JOIN QUEUE
  const handleJoinQueue = async () => {
    if (!selectedQueue || submitting) return;

    const collegePin = localStorage.getItem("collegePin");

    if (!collegePin) {
      setError("College PIN not found. Please log in again.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const createdTicket = await joinQueue(
        selectedQueue.queueId,
        collegePin
      );

      setTicket(createdTicket);
      setSelectedQueue(null);

      // Refresh waiting count
      try {
        const updatedCount = await getWaitingCount(
          createdTicket.queueId
        );

        setQueues((previous) =>
          previous.map((queue) =>
            queue.queueId === createdTicket.queueId
              ? { ...queue, waitingCount: updatedCount }
              : queue
          )
        );
      } catch (err) {
        console.error("Waiting count refresh failed:", err);
      }
    } catch (err: any) {
      console.error("Join queue error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to join queue. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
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
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-800">
              Browse Queues
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              Explore available departments and join a queue.
            </p>
          </div>

          {/* SEARCH */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-8">
            <div className="flex items-center gap-3 bg-slate-50 border border-gray-200 rounded-lg px-4 py-3">
              <Search size={19} className="text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search queues or departments..."
                className="w-full bg-transparent outline-none text-sm text-gray-700"
              />
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6 flex justify-between gap-3">
              <p className="text-sm">{error}</p>

              <button onClick={() => setError("")}>
                <X size={18} />
              </button>
            </div>
          )}

          {/* QUEUE HEADING */}
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-800">
              Available Queues
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {loading
                ? "Loading queues..."
                : `${filteredQueues.length} queues found`}
            </p>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <Loader2
                className="animate-spin text-blue-600"
                size={32}
              />

              <span className="ml-3 text-gray-500">
                Loading queues...
              </span>
            </div>
          )}

          {/* QUEUE CARDS */}
          {!loading && filteredQueues.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

              {filteredQueues.map((queue) => (
                <div
                  key={queue.queueId}
                  className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-blue-200 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                      <Building2 size={23} />
                    </div>

                    <span className="text-xs font-medium px-3 py-1 rounded-full bg-green-100 text-green-700">
                      Available
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mt-5">
                    {queue.queueName}
                  </h3>

                  <p className="text-sm text-blue-600 mt-1">
                    {queue.departmentName}
                  </p>

                  <p className="text-sm text-gray-500 mt-2 min-h-10">
                    {queue.description || "No description available."}
                  </p>

                  <div className="grid grid-cols-2 gap-3 mt-6">

                    <div className="bg-slate-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Users size={16} />
                        <span className="text-xs">Waiting</span>
                      </div>

                      <p className="text-lg font-bold text-gray-800 mt-2">
                        {queue.waitingCount ?? "N/A"}
                      </p>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Clock size={16} />
                        <span className="text-xs">Est. Wait</span>
                      </div>

                      <p className="text-sm font-semibold text-gray-600 mt-2">
                        Not available
                      </p>
                    </div>

                  </div>

                  <button
                    onClick={() => setSelectedQueue(queue)}
                    className="w-full mt-5 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 rounded-lg transition"
                  >
                    Join Queue
                    <ArrowRight size={17} />
                  </button>
                </div>
              ))}

            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && filteredQueues.length === 0 && !error && (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
              <Building2
                size={35}
                className="mx-auto text-gray-300"
              />

              <h3 className="text-lg font-semibold text-gray-800 mt-4">
                No queues found
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Try another queue or department name.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* CONFIRMATION MODAL */}
      {selectedQueue && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-7 w-full max-w-md shadow-xl">

            <div className="bg-blue-50 text-blue-600 w-14 h-14 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={30} />
            </div>

            <h2 className="text-xl font-bold text-gray-800 text-center mt-5">
              Join Queue?
            </h2>

            <p className="text-sm text-gray-500 text-center mt-2">
              You selected{" "}
              <strong>{selectedQueue.queueName}</strong>
              {" "}in {selectedQueue.departmentName}.
              Do you want to continue?
            </p>

            <div className="flex gap-3 mt-7">
              <button
                disabled={submitting}
                onClick={() => setSelectedQueue(null)}
                className="flex-1 border border-gray-200 text-gray-600 font-medium py-3 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                disabled={submitting}
                onClick={handleJoinQueue}
                className="flex-1 bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Joining...
                  </>
                ) : (
                  "Confirm"
                )}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* SUCCESS TICKET MODAL */}
      {ticket && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-7 w-full max-w-md shadow-xl relative">

            <button
              onClick={() => setTicket(null)}
              className="absolute right-5 top-5 text-gray-400 hover:text-gray-700"
            >
              <X size={20} />
            </button>

            <div className="bg-green-50 text-green-600 w-14 h-14 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={30} />
            </div>

            <h2 className="text-xl font-bold text-gray-800 text-center mt-5">
              Successfully Joined!
            </h2>

            <p className="text-sm text-gray-500 text-center mt-2">
              Your queue ticket has been generated.
            </p>

            <div className="bg-slate-50 rounded-xl p-5 mt-6 text-center">
              <Ticket size={25} className="mx-auto text-blue-600" />

              <p className="text-xs text-gray-500 mt-3">
                Your Ticket Number
              </p>

              <p className="text-2xl font-bold text-blue-600 mt-1">
                {ticket.ticketNumber}
              </p>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div>
                  <p className="text-xs text-gray-500">
                    Queue Position
                  </p>

                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {ticket.position}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Status
                  </p>

                  <p className="text-sm font-semibold text-orange-600 mt-2">
                    {ticket.status}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-600 text-center mt-4">
              {ticket.queueName}
            </p>

            <button
              onClick={() => setTicket(null)}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg"
            >
              Done
            </button>

          </div>
        </div>
      )}
    </div>
  );
}

export default BrowseQueues;
