
import type { ReactNode } from "react";
import { useNavigate, NavLink } from "react-router-dom";

import {
    LayoutDashboard,
    Users,
    ListOrdered,
    CalendarDays,
    UserRound,
    LogOut,
    Layers,
} from "lucide-react";

interface SidebarItemProps {
    icon: ReactNode;
    label: string;
    to: string;
}

function FacultySidebar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("collegePin");
        localStorage.removeItem("fullName");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
    };

    return (
        <aside className="w-64 min-h-screen bg-[#10264A] text-white flex flex-col shrink-0">

            {/* Logo */}
            <div className="h-20 flex items-center gap-3 px-6 border-b border-white/10 shrink-0">
                <div className="bg-blue-600 p-2 rounded-lg">
                    <Layers size={24} />
                </div>

                <div>
                    <h1 className="text-xl font-bold tracking-wide">
                        QueueLess
                    </h1>

                    <p className="text-xs text-blue-200">
                        Faculty Portal
                    </p>
                </div>
            </div>

            {/* Faculty Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-2">

                <SidebarItem
                    icon={<LayoutDashboard size={19} />}
                    label="Dashboard"
                    to="/faculty/dashboard"
                />

                <SidebarItem
                    icon={<Users size={19} />}
                    label="Student Requests"
                    to="/faculty/requests"
                />

                <SidebarItem
                    icon={<ListOrdered size={19} />}
                    label="Manage Queue"
                    to="/faculty/queue"
                />

                <SidebarItem
                    icon={<CalendarDays size={19} />}
                    label="Appointments"
                    to="/faculty/appointments"
                />

                <SidebarItem
                    icon={<UserRound size={19} />}
                    label="My Profile"
                    to="/faculty/profile"
                />

            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-white/10 shrink-0">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-3 text-blue-100 hover:bg-red-500/20 hover:text-white rounded-lg transition"
                >
                    <LogOut size={19} />
                    <span>Logout</span>
                </button>
            </div>

        </aside>
    );
}

function SidebarItem({ icon, label, to }: SidebarItemProps) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${
                    isActive
                        ? "bg-blue-600 text-white shadow-md"
                        : "text-blue-100 hover:bg-white/10"
                }`
            }
        >
            {icon}
            <span className="text-sm font-medium">{label}</span>
        </NavLink>
    );
}

export default FacultySidebar;
