
import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

function ProtectedRoute() {
  const { isLoggedIn, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-10 py-9 shadow-lg shadow-slate-200/50">

          {/* Loading Spinner */}
          <div className="relative flex h-14 w-14 items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-blue-600" />
            <span className="text-lg font-bold text-blue-600">A</span>
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Academic Hub
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Verifying your session...
          </p>

          <div className="mt-5 h-1 w-36 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-600" />
          </div>

        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
