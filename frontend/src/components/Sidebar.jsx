
import { NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

function Sidebar() {
  const navigate = useNavigate()
  const { isLoggedIn, logout, user } = useAuth()

  const navItems = [
    {
      name: "Home",
      path: "/",
      icon: (
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z" />
      ),
    },
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1" />
          <rect x="13" y="3" width="8" height="5" rx="1" />
          <rect x="13" y="10" width="8" height="11" rx="1" />
          <rect x="3" y="13" width="8" height="8" rx="1" />
        </>
      ),
    },
    {
      name: "Documents",
      path: "/documents",
      icon: (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      ),
    },
    {
      name: "Saved Documents",
      path: "/saved",
      icon: (
        <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z" />
      ),
    },
    ...(user?.role === "admin"
  ? [
      {
        name: "Admin Panel",
        path: "/admin",
        icon: (
          <>
            <path d="M12 3 4 6v5c0 5.1 3.4 9.3 8 10 4.6-.7 8-4.9 8-10V6l-8-3Z" />
            <path d="m9 12 2 2 4-4" />
          </>
        ),
      },
    ]
  : []),
    {
      name: "Profile",
      path: "/profile",
      icon: (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 21a7 7 0 0 1 14 0" />
        </>
      ),
    },
  ]

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <aside className="fixed left-0 top-16 z-40 hidden h-[calc(100vh-64px)] w-64 flex-col border-r border-slate-800 bg-slate-950 p-5 text-white md:flex">

      {/* Sidebar Header */}
      <div className="mb-9 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-lg font-bold shadow-lg shadow-blue-900/40">
          A
        </div>

        <div>
          <h2 className="text-lg font-bold tracking-tight text-white">
            Academic Hub
          </h2>
          <p className="mt-0.5 text-xs font-medium text-slate-400">
            Student Portal
          </p>
        </div>
      </div>

      {/* Navigation Label */}
      <p className="mb-3 px-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
        Main Menu
      </p>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 overflow-hidden rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-950/40"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.8}
                  stroke="currentColor"
                  className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                    isActive ? "" : "group-hover:scale-110"
                  }`}
                >
                  {item.icon}
                </svg>

                <span>{item.name}</span>

                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Logout */}
      {isLoggedIn && (
        <div className="mt-6 border-t border-slate-800 pt-5">
          <button
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M18 15l3-3m0 0-3-3m3 3H9"
              />
            </svg>

            Logout
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="mt-5 border-t border-slate-800 pt-4">
        <p className="text-center text-[11px] text-slate-500">
          Academic Hub © 2026
        </p>
      </div>

    </aside>
  )
}

export default Sidebar
