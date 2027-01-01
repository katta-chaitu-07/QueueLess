
import { useEffect, useState } from "react";
import {
  getQueues,
  getWaitingCount,
  joinQueue,
  type Queue,
  type QueueTicket,
} from "../services/queueService";

type QueueWithCount = Queue & {
  waitingCount: number;
};

function BrowseQueues() {
  const [queues, setQueues] = useState<QueueWithCount[]>([]);
  const [search, setSearch] = useState("");
  const [selectedQueue, setSelectedQueue] =
    useState<QueueWithCount | null>(null);

  const [ticket, setTicket] = useState<QueueTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Load queues and waiting counts
  const loadQueues = async () => {
    try {
      setLoading(true);
      setError("");

      const queueData = await getQueues();

      const activeQueues = queueData.filter(
        (queue) => queue.active
      );

      const queuesWithCounts = await Promise.all(
        activeQueues.map(async (queue) => {
          try {
            const waitingCount = await getWaitingCount(
              queue.queueId
            );

            return {
              ...queue,
              waitingCount,
            };
          } catch (err) {
            console.error(
              `Waiting count failed for queue ${queue.queueId}:`,
              err
            );

            return {
              ...queue,
              waitingCount: 0,
            };
          }
        })
      );

      setQueues(queuesWithCounts);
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

  useEffect(() => {
    void loadQueues();
  }, []);

  // Join selected queue
  const handleJoinQueue = async () => {
    if (!selectedQueue || submitting) return;

    const collegePin = localStorage.getItem("collegePin");

    if (!collegePin) {
      setError(
        "Student information not found. Please log in again."
      );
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
              ? {
                  ...queue,
                  waitingCount: updatedCount,
                }
              : queue
          )
        );
      } catch (err) {
        console.error(
          "Waiting count refresh failed:",
          err
        );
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

  // Search queues
  const filteredQueues = queues.filter((queue) => {
    const query = search.toLowerCase();

    return (
      queue.queueName.toLowerCase().includes(query) ||
      (queue.description || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Browse Queues
          </h1>

          <p className="mt-2 text-slate-600">
            Select a service queue and join to receive your
            ticket.
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search queues..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Error */}
        {error && (
          <div
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading queues...
          </div>
        ) : filteredQueues.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-lg font-semibold text-slate-800">
              No queues found
            </h2>

            <p className="mt-2 text-slate-500">
              Try another search or check back later.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredQueues.map((queue) => (
              <div
                key={queue.queueId}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {queue.queueName}
                  </h2>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                    Active
                  </span>
                </div>

                <p className="mb-5 min-h-12 text-sm text-slate-600">
                  {queue.description ||
                    "No description available."}
                </p>

                <div className="mb-5 rounded-lg bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">
                    Students waiting
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {queue.waitingCount}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setSelectedQueue(queue);
                  }}
                  className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  Join Queue
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Join Confirmation Modal */}
        {selectedQueue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-900">
                Confirm Queue
              </h2>

              <p className="mt-3 text-slate-600">
                Do you want to join{" "}
                <strong>{selectedQueue.queueName}</strong>?
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Students currently waiting:{" "}
                {selectedQueue.waitingCount}
              </p>

              {error && (
                <p className="mt-4 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setSelectedQueue(null);
                    setError("");
                  }}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleJoinQueue()}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Joining..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Ticket Success Modal */}
        {ticket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
                ✓
              </div>

              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                Queue Joined!
              </h2>

              <p className="mt-2 text-slate-600">
                Your ticket has been created successfully.
              </p>

              <div className="my-6 rounded-xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">
                  Your Ticket Number
                </p>

                <p className="mt-2 text-3xl font-bold text-blue-600">
                  {ticket.ticketNumber}
                </p>

                <p className="mt-3 text-sm text-slate-600">
                  Position: {ticket.position}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  Status: {ticket.status}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setTicket(null)}
                className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default BrowseQueues;
