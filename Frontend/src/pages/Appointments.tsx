
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import {
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  X,
  CheckCircle2,
} from "lucide-react";

type Appointment = {
  id: number;
  department: string;
  service: string;
  date: string;
  time: string;
  status: "Confirmed" | "Completed" | "Cancelled";
};

const initialAppointments: Appointment[] = [
  {
    id: 1,
    department: "Administration",
    service: "Certificate Verification",
    date: "2026-12-22",
    time: "10:30 AM",
    status: "Confirmed",
  },
  {
    id: 2,
    department: "Examination Cell",
    service: "Exam Registration Query",
    date: "2026-12-24",
    time: "11:00 AM",
    status: "Confirmed",
  },
  {
    id: 3,
    department: "Accounts Department",
    service: "Fee Payment Enquiry",
    date: "2026-12-15",
    time: "02:00 PM",
    status: "Completed",
  },
];

const Appointments = () => {
  const [appointments, setAppointments] =
    useState<Appointment[]>(initialAppointments);

  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    department: "",
    service: "",
    date: "",
    time: "",
  });

  const [activeTab, setActiveTab] = useState("All");

  const today = new Date().toLocaleDateString("en-CA");

  const filteredAppointments = appointments.filter((appointment) => {
    if (activeTab === "Upcoming") {
      return (
        appointment.status === "Confirmed" &&
        appointment.date >= today
      );
    }

    if (activeTab === "Completed") {
      return appointment.status === "Completed";
    }

    if (activeTab === "Cancelled") {
      return appointment.status === "Cancelled";
    }

    return true;
  });

  const handleBooking = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newAppointment: Appointment = {
      id: Date.now(),
      department: formData.department,
      service: formData.service,
      date: formData.date,
      time: formData.time,
      status: "Confirmed",
    };

    setAppointments((previous) => [
      newAppointment,
      ...previous,
    ]);

    setFormData({
      department: "",
      service: "",
      date: "",
      time: "",
    });

    setShowModal(false);
    setActiveTab("All");
  };

  const handleCancel = (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === id
          ? { ...appointment, status: "Cancelled" }
          : appointment
      )
    );
  };

  const getStatusStyle = (status: Appointment["status"]) => {
    switch (status) {
      case "Confirmed":
        return "bg-blue-50 text-blue-700";

      case "Completed":
        return "bg-green-50 text-green-700";

      case "Cancelled":
        return "bg-red-50 text-red-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 min-w-0 min-h-screen">

        <Header />

        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">

          {/* Page Heading */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                My Appointments
              </h1>

              <p className="text-sm text-slate-500 mt-1">
                Book and manage your campus appointments.
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
            >
              <Plus size={18} />
              Book Appointment
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 mb-6 sm:mb-8">

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  Total Appointments
                </p>

                <CalendarDays className="text-indigo-600" size={21} />
              </div>

              <h2 className="text-3xl font-bold text-slate-900 mt-3">
                {appointments.length}
              </h2>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  Upcoming
                </p>

                <Clock className="text-blue-600" size={21} />
              </div>

              <h2 className="text-3xl font-bold text-slate-900 mt-3">
                {appointments.filter(
                  (a) => a.status === "Confirmed" && a.date >= today
                ).length}
              </h2>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:col-span-2 xl:col-span-1">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  Completed
                </p>

                <CheckCircle2 className="text-green-600" size={21} />
              </div>

              <h2 className="text-3xl font-bold text-slate-900 mt-3">
                {appointments.filter(
                  (a) => a.status === "Completed"
                ).length}
              </h2>
            </div>

          </div>

          {/* Appointment List */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">

            {/* Tabs */}
            <div className="p-4 sm:p-5 border-b border-slate-100">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {["All", "Upcoming", "Completed", "Cancelled"].map(
                  (tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition ${
                        activeTab === tab
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Appointment Details */}
            <div className="divide-y divide-slate-100">

              {filteredAppointments.length === 0 ? (
                <div className="p-8 sm:p-12 text-center">
                  <CalendarDays
                    size={38}
                    className="mx-auto text-slate-300 mb-3"
                  />

                  <h3 className="font-semibold text-slate-800">
                    No appointments found
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    Your appointments will appear here.
                  </p>
                </div>
              ) : (
                filteredAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-5"
                  >

                    <div className="flex items-start gap-3 sm:gap-4 min-w-0">

                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                        <CalendarDays
                          size={22}
                          className="text-indigo-600"
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 break-words">
                          {appointment.service}
                        </h3>

                        <p className="text-sm text-slate-500 mt-1">
                          {appointment.department}
                        </p>

                        <div className="flex flex-wrap gap-3 sm:gap-4 mt-3 text-sm text-slate-500">

                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={15} />
                            {appointment.date}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Clock size={15} />
                            {appointment.time}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <MapPin size={15} />
                            Campus
                          </span>

                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 pl-14 md:pl-0">

                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusStyle(
                          appointment.status
                        )}`}
                      >
                        {appointment.status}
                      </span>

                      {appointment.status === "Confirmed" && (
                        <button
                          onClick={() => handleCancel(appointment.id)}
                          className="text-sm font-medium text-red-600 hover:text-red-700 px-3 py-2 rounded-lg hover:bg-red-50 transition"
                        >
                          Cancel
                        </button>
                      )}

                    </div>
                  </div>
                ))
              )}

            </div>
          </div>

        </div>
      </main>

      {/* Booking Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">

            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Book an Appointment
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Choose your department and preferred time.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 p-2 rounded-lg hover:bg-slate-100 transition"
                aria-label="Close booking form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleBooking} className="p-4 sm:p-6 space-y-5">

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Department
                </label>

                <select
                  required
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      department: e.target.value,
                      service: "",
                    })
                  }
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select department</option>
                  <option value="Administration">Administration</option>
                  <option value="Examination Cell">Examination Cell</option>
                  <option value="Accounts Department">Accounts Department</option>
                  <option value="Student Services">Student Services</option>
                  <option value="Academic Section">Academic Section</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Service
                </label>

                <select
                  required
                  value={formData.service}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      service: e.target.value,
                    })
                  }
                  disabled={!formData.department}
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                >
                  <option value="">Select service</option>
                  <option value="General Enquiry">General Enquiry</option>
                  <option value="Certificate Verification">Certificate Verification</option>
                  <option value="Document Submission">Document Submission</option>
                  <option value="Application Status">Application Status</option>
                  <option value="Fee Payment Enquiry">Fee Payment Enquiry</option>
                  <option value="Exam Registration Query">Exam Registration Query</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Appointment Date
                </label>

                <input
                  type="date"
                  required
                  min={today}
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      date: e.target.value,
                    })
                  }
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Preferred Time
                </label>

                <select
                  required
                  value={formData.time}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      time: e.target.value,
                    })
                  }
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select time</option>
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full sm:flex-1 border border-slate-300 text-slate-700 rounded-xl py-3 text-sm font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="w-full sm:flex-1 bg-indigo-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-indigo-700 transition"
                >
                  Confirm Booking
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Appointments;
