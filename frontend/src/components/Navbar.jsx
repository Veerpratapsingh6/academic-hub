
import { useEffect, useState } from "react"
import api from "../api"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

function ProfileIcon() {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-200 transition group-hover:scale-105">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 6.75a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0"
        />
      </svg>
    </div>
  )
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(null)
  const [notifications, setNotifications] = useState(null)
  const [showNotifications, setShowNotifications] = useState(false)
  const navigate = useNavigate()
  const { isLoggedIn, user, logout } = useAuth()

  const profileLinkClass =
  "group flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-1.5 pr-4 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50"

  const visibleUnreadCount = isLoggedIn ? (unreadCount ?? 0) : 0
  const visibleNotifications = isLoggedIn ? (notifications ?? []) : []

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    navigate("/login")
  }

  useEffect(() => {
  if (!isLoggedIn) {
    return
  }

  const fetchNotifications = async () => {
    try {
      const [countResponse, notificationsResponse] = await Promise.all([
        api.get("/notifications/unread-count"),
        api.get("/notifications")
      ])

      setUnreadCount(countResponse.data.unread_count)
      setNotifications(notificationsResponse.data)
    } catch (error) {
      console.error("Failed to fetch notifications:", error)
    }
  }

  fetchNotifications()

  const interval = setInterval(fetchNotifications, 30000)

  return () => clearInterval(interval)
}, [isLoggedIn])

const handleNotificationClick = async (notification) => {
  try {
    if (!notification.is_read) {
      await api.patch(`/notifications/${notification.id}/read`)

      setNotifications((prev) =>
        prev.map((item) =>
          item.id === notification.id
            ? { ...item, is_read: true }
            : item
        )
      )

      setUnreadCount((prev) => Math.max(0, prev - 1))
    }
  } catch (error) {
    console.error("Failed to mark notification as read:", error)
  }
}


  return (
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-slate-200 bg-white">
      <div className="flex h-16 items-center justify-between px-6">

        {/* Branding */}
        <Link
          to="/"
          className="text-2xl font-bold tracking-tight text-blue-600 transition hover:text-blue-700"
        >
          Academic Hub
        </Link>

        {/* Desktop Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {isLoggedIn ? (
            <>
            {isLoggedIn && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative rounded-full p-2 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                  aria-label="Notifications"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.8}
                    stroke="currentColor"
                    className="h-6 w-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9a6 6 0 0 0-12 0v.75a8.967 8.967 0 0 1-2.311 6.022 23.848 23.848 0 0 0 5.454 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
                    />
                  </svg>
            
                  {visibleUnreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
                {showNotifications && (
                  <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <h3 className="font-semibold text-slate-800">
                        Notifications
                      </h3>
                      <span className="text-xs text-slate-500">
                        {visibleUnreadCount} unread
                      </span>
                    </div>
                
                    <div className="max-h-80 overflow-y-auto">
                      {visibleNotifications.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-slate-500">
                          No notifications yet
                        </p>
                      ) : (
                        visibleNotifications.map((notification) => (
                          <button
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className={`block w-full border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-50 ${
                              notification.is_read ? "bg-white" : "bg-blue-50"
                            }`}
                          >
                            <p className="text-sm font-semibold text-slate-800">
                              {notification.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-600">
                              {notification.message}
                            </p>
                            {!notification.is_read && (
                              <span className="mt-2 inline-block text-xs font-medium text-blue-600">
                                New
                              </span>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            <Link
              to="/profile"
              title="My Profile"
              aria-label="My Profile"
              className={profileLinkClass}
            >
              <ProfileIcon />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700">
                Profile
              </span>
            </Link>
            
{user?.role === "admin" && (
  <Link
    to="/admin"
    className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm transition-all duration-200 hover:border-blue-200 hover:bg-blue-100 hover:text-indigo-700"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 13.125 12 3l9 10.125M5.25 10.5V21h13.5V10.5M9 21v-6h6v6"
      />
    </svg>
    <span>Admin Panel</span>
  </Link>
)}
          </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 font-medium text-slate-700 transition hover:text-blue-600"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
        
          {isLoggedIn && (
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9a6 6 0 0 0-12 0v.75a8.967 8.967 0 0 1-2.311 6.022 23.848 23.848 0 0 0 5.454 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
                />
              </svg>
        
              {visibleUnreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
          )}
        
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
          >
            {menuOpen ? (
              // Existing Close SVG
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="h-6 w-6"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 12 12M18 6 6 18" />
              </svg>
            ) : (
              // Existing Menu SVG
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="h-6 w-6"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
        {showNotifications && isLoggedIn && (
          <div className="absolute right-6 top-16 z-50 w-80 max-w-[calc(100vw-3rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl md:hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="font-semibold text-slate-800">
                Notifications
              </h3>
              <span className="text-xs text-slate-500">
                {visibleUnreadCount} unread
              </span>
            </div>
        
            <div className="max-h-80 overflow-y-auto">
              {visibleNotifications.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-slate-500">
                  No notifications yet
                </p>
              ) : (
                visibleNotifications.map((notification) => (
                  <button
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`block w-full border-b border-slate-100 px-4 py-3 text-left ${
                      notification.is_read ? "bg-white" : "bg-blue-50"
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-800">
                      {notification.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {notification.message}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="space-y-2 border-t border-slate-200 bg-white px-6 py-4 md:hidden">

          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-4 py-3 text-slate-700 transition hover:bg-slate-100"
          >
            Home
          </Link>

          <Link
            to="/dashboard"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-4 py-3 text-slate-700 transition hover:bg-slate-100"
          >
            Dashboard
          </Link>

          <Link
            to="/documents"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-4 py-3 text-slate-700 transition hover:bg-slate-100"
          >
            Documents
          </Link>

          <Link
            to="/saved"
            onClick={() => setMenuOpen(false)}
            className="block rounded-xl px-4 py-3 text-slate-700 transition hover:bg-slate-100"
          >
            Saved Documents
          </Link>

          <Link
            to="/profile"
            onClick={() => setMenuOpen(false)}
            title="My Profile"
            aria-label="My Profile"
            className={profileLinkClass}
          >
            <ProfileIcon />
            <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700">
              Profile
            </span>
          </Link>
          
{user?.role === "admin" && (
  <Link
    to="/admin"
    onClick={() => setMenuOpen(false)}
    className="flex items-center gap-3 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 font-semibold text-blue-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:from-blue-100 hover:to-indigo-100 active:scale-[0.99]"
  >
    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        stroke="currentColor"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 13.125 12 3l9 10.125M5.25 10.5V21h13.5V10.5M9 21v-6h6v6"
        />
      </svg>
    </span>
    <span>Admin Panel</span>
    <span className="ml-auto rounded-full bg-blue-100 px-2 py-1 text-xs font-bold text-blue-700">
      ADMIN
    </span>
  </Link>
)}


          {/* Mobile Logout */}
          {isLoggedIn ? (
            <div className="mt-4 border-t border-slate-200 pt-4">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3.5 text-left font-semibold text-red-600 transition-all duration-200 hover:border-red-200 hover:bg-red-100 active:scale-[0.99]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-red-500 shadow-sm">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.8}
                    stroke="currentColor"
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M18 15l3-3m0 0-3-3m3 3H9"
                    />
                  </svg>
                </div>
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2 border-t border-slate-200 pt-4">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-4 py-3 text-slate-700 transition hover:bg-slate-100"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl bg-blue-600 px-4 py-3 text-center text-white transition hover:bg-blue-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}

export default Navbar
