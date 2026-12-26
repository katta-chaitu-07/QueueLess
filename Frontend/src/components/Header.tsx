
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Bell,
  ChevronDown,
  Layers,
  UserRound,
  LogOut,
  Check,
  CheckCheck,
  X,
} from "lucide-react";

import {
  getMyNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  type Notification,
} from "../services/notificationService";

function Header() {
  const navigate = useNavigate();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);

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

  // Fetch unread notification count
  const fetchUnreadCount = async () => {
    try {
      const unread = await getUnreadNotifications();
      setUnreadCount(unread.length);
    } catch (error) {
      console.error("Failed to fetch unread notifications:", error);
    }
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setIsLoadingNotifications(true);

      const data = await getMyNotifications();
      setNotifications(data);

      await fetchUnreadCount();
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  // Load unread count when Header mounts
  useEffect(() => {
    fetchUnreadCount();
  }, []);

  // Toggle notification dropdown
  const handleNotificationClick = async () => {
    setIsNotificationOpen((previous) => !previous);
    setIsProfileOpen(false);

    if (!isNotificationOpen) {
      await fetchNotifications();
    }
  };

  // Mark notification as read
  const handleMarkAsRead = async (notificationId: number) => {
    try {
      const updatedNotification =
        await markNotificationAsRead(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notificationId === notificationId
            ? updatedNotification
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(
        (notification) => !notification.read
      );

      for (const notification of unreadNotifications) {
        await markNotificationAsRead(notification.notificationId);
      }

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          read: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);

      await fetchNotifications();
    }
  };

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
        <div className="relative">
          <button
            type="button"
            onClick={handleNotificationClick}
            className="relative text-gray-600 hover:text-blue-600 transition"
            aria-label="Notifications"
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* Notification dropdown */}
          {isNotificationOpen && (
            <div className="absolute right-0 mt-4 w-80 sm:w-96 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">

              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Notifications
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <CheckCheck size={14} />
                      Mark all read
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsNotificationOpen(false)}
                    className="text-gray-400 hover:text-gray-700"
                    aria-label="Close notifications"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Notification list */}
              <div className="max-h-96 overflow-y-auto">

                {isLoadingNotifications ? (
                  <div className="p-8 text-center text-sm text-gray-500">
                    Loading notifications...
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell
                      size={30}
                      className="mx-auto text-gray-300 mb-3"
                    />

                    <p className="text-sm font-medium text-gray-700">
                      No notifications yet
                    </p>

                    <p className="text-xs text-gray-400 mt-1">
                      You're all caught up!
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.notificationId}
                      className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition ${
                        !notification.read ? "bg-blue-50/50" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">

                        <div className="mt-1">
                          {!notification.read ? (
                            <span className="block w-2 h-2 rounded-full bg-blue-600" />
                          ) : (
                            <Check
                              size={15}
                              className="text-green-600"
                            />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800">
                            {notification.title}
                          </p>

                          <p className="text-sm text-gray-600 mt-1 break-words">
                            {notification.message}
                          </p>

                          <p className="text-xs text-gray-400 mt-2">
                            {new Date(notification.createdAt).toLocaleString()}
                          </p>

                          {!notification.read && (
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkAsRead(
                                  notification.notificationId
                                )
                              }
                              className="text-xs text-blue-600 hover:text-blue-800 font-medium mt-2"
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}

              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative">

          <button
            type="button"
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotificationOpen(false);
            }}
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
