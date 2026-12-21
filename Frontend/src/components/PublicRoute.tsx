
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

interface PublicRouteProps {
    children: ReactNode;
}

function PublicRoute({ children }: PublicRouteProps) {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role")?.toUpperCase();

    if (token) {
        switch (role) {
            case "STUDENT":
                return <Navigate to="/student/dashboard" replace />;

            case "FACULTY":
            case "STAFF":
            case "ADMIN":
                return <Navigate to="/faculty/dashboard" replace />;

            default:
                return <Navigate to="/" replace />;
        }
    }

    return <>{children}</>;
}

export default PublicRoute;
