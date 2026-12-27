import { BrowserRouter, Routes, Route } from "react-router-dom"

import MainLayout from "./layouts/MainLayout"

import { lazy, Suspense } from "react"

const Home = lazy(() => import("./pages/Home"))
const Login = lazy(() => import("./pages/Login"))
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"))
const ResetPassword = lazy(() => import("./pages/ResetPassword"))
const Register = lazy(() => import("./pages/Register"))
const Dashboard = lazy(() => import("./pages/Dashboard"))
const Documents = lazy(() => import("./pages/Documents"))
const DocumentDetails = lazy(() => import("./pages/DocumentDetails"))
const Profile = lazy(() => import("./pages/Profile"))
import ProtectedRoute from "./components/ProtectedRoute"
import { AuthProvider } from "./context/AuthContext"
const SavedDocuments = lazy(() => import("./pages/SavedDocuments"))
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"))
import AdminRoute from "./components/AdminRoute"

function App() {
  return (
    <AuthProvider>
    <BrowserRouter>
      <Suspense fallback={<div className="p-6 text-center">Loading...</div>}>
       <Routes>

        
        {/* Main Application Layout */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
        
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/documents" element={<Documents />} />
            <Route
              path="/documents/:id"
              element={<DocumentDetails />}
            />
            <Route path="/profile" element={<Profile />} />
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
            <Route path="/saved" element={<SavedDocuments />} />
          </Route>
        </Route>


        {/* Authentication Pages */}
        <Route path="/login" element={<Login />} />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />
        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route path="/register" element={<Register />} />

      </Routes>
    </Suspense>
    </BrowserRouter>
  </AuthProvider>
  )
}

export default App