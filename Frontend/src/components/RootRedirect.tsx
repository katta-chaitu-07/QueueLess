
import { Navigate } from "react-router-dom";

function RootRedirect() {

    const token = localStorage.getItem("token");
    const storedRole = localStorage.getItem("role")?.trim().toUpperCase();

    if (!token || !storedRole) {
        return <Navigate to="/roles" replace />;
    }

    switch (storedRole) {

        case "STUDENT":
            return <Navigate to="/student/dashboard" replace />;

        case "FACULTY":
        case "STAFF":
            return <Navigate to="/faculty/dashboard" replace />;

        case "ADMIN":
            return <Navigate to="/admin/dashboard" replace />;

        default:
            return <Navigate to="/roles" replace />;
    }
}

export default RootRedirect;
