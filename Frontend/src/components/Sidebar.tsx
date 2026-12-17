
import type { ReactNode } from "react";

import {
  LayoutDashboard,
  ListOrdered,
  Ticket,
  CalendarDays,
  UserRound,
  LogOut,
  Layers,
} from "lucide-react";

interface SidebarItemProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
}

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-[#10264A] text-white flex flex-col shrink-0">

      {/* Logo section */}
      <div className="h-20 flex items-center gap-3 px-6 border-b border-white/10">

        <div className="bg-blue-600 p-2 rounded-lg">
          <Layers size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide">
            QueueLess
          </h1>

          <p className="text-xs text-blue-200">
            Smart Queue Management
          </p>
        </div>

      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">

        <SidebarItem
          icon={<LayoutDashboard size={19} />}
          label="Dashboard"
          active
        />

        <SidebarItem
          icon={<ListOrdered size={19} />}
          label="Browse Queues"
        />

        <SidebarItem
          icon={<Ticket size={19} />}
          label="My Tickets"
        />

        <SidebarItem
          icon={<CalendarDays size={19} />}
          label="Appointments"
        />

        <SidebarItem
          icon={<UserRound size={19} />}
          label="My Profile"
        />

      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">

        <button className="flex items-center gap-3 w-full px-4 py-3 text-blue-100 hover:bg-white/10 rounded-lg transition">
          <LogOut size={19} />
          <span>Logout</span>
        </button>

      </div>

    </aside>
  );
}

function SidebarItem({
  icon,
  label,
  active = false,
}: SidebarItemProps) {
  return (
    <button
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${
        active
          ? "bg-blue-600 text-white shadow-md"
          : "text-blue-100 hover:bg-white/10"
      }`}
    >
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

export default Sidebar;
