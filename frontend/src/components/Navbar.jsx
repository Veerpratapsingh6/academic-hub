
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const { isLoggedIn, logout } = useAuth()

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    navigate("/login")
  }

  const profileLinkClass =
    "group flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-1.5 pr-4 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50"

  const ProfileIcon = () => (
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

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-95 md:hidden"
        >
          {menuOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m6 6 12 12M18 6 6 18"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 7h16M4 12h16M4 17h16"
              />
            </svg>
          )}
        </button>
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
