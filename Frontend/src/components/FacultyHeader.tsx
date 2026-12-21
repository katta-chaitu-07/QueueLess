
import { Bell, Search, UserRound } from "lucide-react";

function FacultyHeader() {
    const fullName = localStorage.getItem("fullName") || "Faculty";

    return (
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-30">

            {/* Left Section */}
            <div>
                <h2 className="text-xl font-bold text-slate-800">
                    Faculty Portal
                </h2>

                <p className="text-sm text-slate-500">
                    Manage your queues and student appointments
                </p>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-5">

                {/* Search */}
                <button
                    type="button"
                    className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition"
                    aria-label="Search"
                >
                    <Search size={20} />
                </button>

                {/* Notifications */}
                <button
                    type="button"
                    className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition"
                    aria-label="Notifications"
                >
                    <Bell size={20} />

                    <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
                </button>

                {/* Profile */}
                <div className="flex items-center gap-3 border-l border-slate-200 pl-5">

                    <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                        <UserRound size={21} />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-slate-800">
                            {fullName}
                        </p>

                        <p className="text-xs text-slate-500">
                            Faculty
                        </p>
                    </div>

                </div>

            </div>

        </header>
    );
}

export default FacultyHeader;
