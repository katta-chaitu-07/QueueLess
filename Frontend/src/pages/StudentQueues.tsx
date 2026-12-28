
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Ticket, ArrowLeft } from "lucide-react";

import {
  getQueues,
  joinQueue,
} from "../../services/queueService";

import type {
  Queue,
  QueueTicket,
} from "../../services/queueService";

function StudentQueues() {
  const navigate = useNavigate();

  const [queues, setQueues] = useState<Queue[]>([]);
  const [loading, setLoading] = useState(true);
  const [joiningQueueId, setJoiningQueueId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<QueueTicket | null>(null);

  useEffect(() => {
    const fetchQueues = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getQueues();

        setQueues(data.filter((queue) => queue.active));
      } catch (err) {
        console.error("Failed to fetch queues:", err);
        setError("Unable to load queues. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchQueues();
  }, []);

  const handleJoinQueue = async (queueId: number) => {
    try {
      setJoiningQueueId(queueId);
      setError("");
      setSuccess(null);

      const collegePin = localStorage.getItem("collegePin");

      if (!collegePin) {
        setError("Student information not found. Please log in again.");
        return;
      }

      const ticket = await joinQueue(queueId, collegePin);

      setSuccess(ticket);
    } catch (err: any) {
      console.error("Failed to join queue:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to join queue. Please try again."
      );
    } finally {
      setJoiningQueueId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => navigate("/student/dashboard")}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800">
            Available Queues
          </h1>

          <p className="text-gray-500 mt-2">
            Select a queue and join to receive your ticket.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6">
            <h2 className="font-semibold text-green-800">
              Successfully joined the queue!
            </h2>

            <p className="text-green-700 mt-2">
              Ticket Number: {success.ticketNumber}
            </p>

            <p className="text-green-700">
              Position: {success.position}
            </p>

            <button
              onClick={() => navigate("/student/tickets")}
              className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              View My Tickets
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 text-gray-500">
            Loading available queues...
          </div>
        ) : queues.length === 0 ? (
          <div className="bg-white rounded-xl border p-10 text-center">
            <Users size={40} className="mx-auto text-gray-400 mb-4" />

            <h2 className="font-semibold text-gray-700">
              No Active Queues
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              There are currently no available queues.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {queues.map((queue) => (
              <div
                key={queue.queueId}
                className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
              >
                <div className="flex justify-between items-start">

                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      {queue.queueName}
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                      {queue.description || "No description available."}
                    </p>
                  </div>

                  <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                    Active
                  </span>

                </div>

                <div className="mt-6 flex items-center justify-between">

                  <span className="text-sm text-gray-500">
                    <Ticket size={16} className="inline mr-1" />
                    Queue ID: {queue.queueId}
                  </span>

                  <button
                    onClick={() => handleJoinQueue(queue.queueId)}
                    disabled={joiningQueueId !== null}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
                  >
                    {joiningQueueId === queue.queueId
                      ? "Joining..."
                      : "Join Queue"}
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default StudentQueues;
