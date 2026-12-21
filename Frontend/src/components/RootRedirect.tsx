
import { Navigate } from "react-router-dom";

function RootRedirect() {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role")?.toUpperCase();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    switch (role) {
        case "STUDENT":
            return <Navigate to="/student/dashboard" replace />;

        case "FACULTY":
            return <Navigate to="/faculty/dashboard" replace />;

        case "STAFF":
            return <Navigate to="/faculty/dashboard" replace />;

        case "ADMIN":
            return <Navigate to="/faculty/dashboard" replace />;

        default:
            localStorage.clear();
            return <Navigate to="/login" replace />;
    }
}

export default RootRedirect;
