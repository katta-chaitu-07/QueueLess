
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Common components
import ProtectedRoute from "./components/ProtectedRoute";
import RootRedirect from "./components/RootRedirect";

// Student pages
import BrowseQueues from "./pages/BrowseQueues";
import Appointments from "./pages/Appointments";
import Login from "./pages/Login";
import MyTickets from "./pages/MyTickets";
import Register from "./pages/Register";
import RoleSelection from "./pages/RoleSelection";
import StudentDashboard from "./pages/StudentDashboard";
import StudentProfile from "./pages/StudentProfile";

// Faculty pages
import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import FacultyRequests from "./pages/faculty/FacultyRequests";
import FacultyQueue from "./pages/faculty/FacultyQueue";
import FacultyAppointments from "./pages/faculty/FacultyAppointments";
import FacultyProfile from "./pages/faculty/FacultyProfile";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import FacultyManagement from "./pages/admin/FacultyManagement";
import DepartmentManagement from "./pages/admin/DepartmentManagement";
import QueueManagement from "./pages/admin/QueueManagement";
import AppointmentManagement from "./pages/admin/AppointmentManagement";
import StudentManagement from "./pages/admin/StudentManagement";
import RequestManagement from "./pages/admin/RequestManagement";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route path="/" element={<RoleSelection />} />
                <Route path="/roles" element={<RoleSelection />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Student routes */}
                <Route
                    path="/student/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["STUDENT"]}>
                            <StudentDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/student/browse-queues"
                    element={
                        <ProtectedRoute allowedRoles={["STUDENT"]}>
                            <BrowseQueues />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/student/my-tickets"
                    element={
                        <ProtectedRoute allowedRoles={["STUDENT"]}>
                            <MyTickets />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/student/appointments"
                    element={
                        <ProtectedRoute allowedRoles={["STUDENT"]}>
                            <Appointments />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/student/profile"
                    element={
                        <ProtectedRoute allowedRoles={["STUDENT"]}>
                            <StudentProfile />
                        </ProtectedRoute>
                    }
                />

                {/* Faculty routes */}
                <Route
                    path="/faculty/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["FACULTY", "STAFF"]}>
                            <FacultyDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/faculty/requests"
                    element={
                        <ProtectedRoute allowedRoles={["FACULTY", "STAFF"]}>
                            <FacultyRequests />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/faculty/queue"
                    element={
                        <ProtectedRoute allowedRoles={["FACULTY", "STAFF"]}>
                            <FacultyQueue />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/faculty/appointments"
                    element={
                        <ProtectedRoute allowedRoles={["FACULTY", "STAFF"]}>
                            <FacultyAppointments />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/faculty/profile"
                    element={
                        <ProtectedRoute allowedRoles={["FACULTY", "STAFF"]}>
                            <FacultyProfile />
                        </ProtectedRoute>
                    }
                />

                {/* Admin routes */}
                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/faculty"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <FacultyManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/departments"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <DepartmentManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/queues"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <QueueManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/appointments"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AppointmentManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/students"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <StudentManagement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/requests"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <RequestManagement />
                        </ProtectedRoute>
                    }
                />

                {/* Fallback */}
                <Route path="*" element={<RootRedirect />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
