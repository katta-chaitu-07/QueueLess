
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Layers,
} from "lucide-react";

function Header() {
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

      {/* Welcome section - desktop */}
      <div className="hidden sm:block">
        <h2 className="text-xl font-semibold text-gray-800">
          Welcome back, Chaitanya!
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
        <button className="relative text-gray-600 hover:text-blue-600">
          <Bell size={21} />

          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Profile */}
        <button className="flex items-center gap-2 sm:gap-3">

          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">
            C
          </div>

          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-gray-800">
              Chaitanya
            </p>

            <p className="text-xs text-gray-500">
              Student
            </p>
          </div>

          <ChevronDown size={16} className="text-gray-500 hidden sm:block" />

        </button>

      </div>

    </header>
  );
}

export default Header;
