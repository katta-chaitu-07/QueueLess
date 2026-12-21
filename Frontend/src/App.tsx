
import { BrowserRouter, Routes, Route } from "react-router-dom";

import RoleSelection from "./pages/RoleSelection";
import Login from "./pages/Login";
import Register from "./pages/Register";

import StudentDashboard from "./pages/StudentDashboard";
import BrowseQueues from "./pages/BrowseQueues";
import MyTickets from "./pages/MyTickets";
import Appointments from "./pages/Appointments";
import StudentProfile from "./pages/StudentProfile";

import FacultyDashboard from "./pages/FacultyDashboard";
import FacultyQueue from "./pages/FacultyQueue";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import RootRedirect from "./components/RootRedirect";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Welcome page */}
                <Route path="/" element={<RoleSelection />} />

                {/* Public routes */}
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                <Route
                    path="/register"
                    element={
                        <PublicRoute>
                            <Register />
                        </PublicRoute>
                    }
                />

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
                    path="/faculty/queue"
                    element={
                        <ProtectedRoute allowedRoles={["FACULTY", "STAFF"]}>
                            <FacultyQueue />
                        </ProtectedRoute>
                    }
                />

                {/* Administration route - to be implemented */}
                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <div className="min-h-screen flex items-center justify-center">
                                <h1 className="text-2xl font-bold">
                                    Administration Dashboard - Coming Soon
                                </h1>
                            </div>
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
