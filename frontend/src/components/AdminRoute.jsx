import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

function AdminRoute() {
  const { isLoggedIn, isLoading, user } = useAuth()

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default AdminRoute