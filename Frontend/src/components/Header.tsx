
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Bell,
  ChevronDown,
  Layers,
  UserRound,
  LogOut,
} from "lucide-react";

function Header() {
  const navigate = useNavigate();

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Get logged-in student information
  const fullName = localStorage.getItem("fullName") || "Student";
  const role = localStorage.getItem("role") || "STUDENT";

  // Generate student initials
  const initials = fullName
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  // Logout functionality
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("collegePin");
    localStorage.removeItem("fullName");
    localStorage.removeItem("role");

    navigate("/login", { replace: true });
  };

  return (
    <header className="min-h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 gap-4">

      {/* Mobile logo */}
      <div className="flex items-center gap-2 lg:hidden">
        <div className="bg-blue-600 text-white p-2 rounded-lg">
          <Layers size={20} />
        </div>

        <h1 className="font-bold text-gray-800">
          QueueLess
        </h1>
      </div>

      {/* Welcome section */}
      <div className="hidden sm:block">
        <h2 className="text-xl font-semibold text-gray-800">
          Welcome back, {fullName}!
        </h2>

        <p className="text-sm text-gray-500">
          Here's what's happening with your queues today.
        </p>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3 sm:gap-5 ml-auto">

        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
          <Search size={18} className="text-gray-500" />

          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm w-32 lg:w-40"
          />
        </div>

        {/* Notifications */}
        <button
          type="button"
          className="relative text-gray-600 hover:text-blue-600"
        >
          <Bell size={21} />

          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Profile dropdown */}
        <div className="relative">

          <button
            type="button"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2 sm:gap-3"
          >
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">
              {initials}
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-gray-800">
                {fullName}
              </p>

              <p className="text-xs text-gray-500">
                {role}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`text-gray-500 hidden sm:block transition-transform ${
                isProfileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown menu */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-2 z-50">

              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800">
                  {fullName}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  {role}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="flex items-center gap-3 w-full px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
              >
                <UserRound size={17} />
                My Account
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut size={17} />
                Logout
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}

export default Header;
