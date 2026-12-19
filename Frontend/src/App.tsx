
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import StudentDashboard from "./pages/StudentDashboard";
import BrowseQueues from "./pages/BrowseQueues";
import MyTickets from "./pages/MyTickets";
import Appointments from "./pages/Appointments";
import StudentProfile from "./pages/StudentProfile";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import RootRedirect from "./components/RootRedirect";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<RootRedirect />} />

                {/* Public routes */}
                <Route element={<PublicRoute />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Route>

                {/* Protected routes */}
                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/student/dashboard"
                        element={<StudentDashboard />}
                    />

                    <Route
                        path="/student/queues"
                        element={<BrowseQueues />}
                    />

                    <Route
                        path="/student/tickets"
                        element={<MyTickets />}
                    />

                    <Route
                        path="/student/appointments"
                        element={<Appointments />}
                    />

                    <Route
                        path="/student/profile"
                        element={<StudentProfile />}
                    />
                </Route>

                <Route path="*" element={<RootRedirect />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
