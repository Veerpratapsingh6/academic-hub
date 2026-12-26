import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import api from "../api"
import { useAuth } from "../context/AuthContext"

function Login() {

   const navigate = useNavigate()
   const { login } = useAuth()

   const [email, setEmail] = useState("")
   const [password, setPassword] = useState("")
   
   const [emailError, setEmailError] = useState("")
   const [passwordError, setPasswordError] = useState("")
   const [loginError, setLoginError] = useState("")


  
return (
  <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-10 sm:px-6">

    {/* Background Decorations */}
    <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-400/15 blur-3xl" />
    <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-400/15 blur-3xl" />

    <div className="relative w-full max-w-md">

      {/* Branding */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-3xl font-bold text-white shadow-lg shadow-blue-500/30">
          A
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-400">
          Academic Hub
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Your learning journey starts here.
        </p>
      </div>

      {/* Login Card */}
      <div className="rounded-3xl border border-white/10 bg-white p-6 shadow-2xl shadow-black/20 sm:p-9">

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Login to continue learning and exploring your academic resources.
          </p>
        </div>

        <form
          onSubmit={async(e) => {
            e.preventDefault()

            setEmailError("")
            setPasswordError("")

            let isValid = true

            if (!email.trim()) {
              setEmailError("Please enter your email.")
              isValid = false
            }
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
              setEmailError("Please enter a valid email address.")
              isValid = false
            }

            if (!password.trim()) {
              setPasswordError("Please enter your password.")
              isValid = false
            }
            else if (password.length < 8) {
              setPasswordError("Password must be at least 8 characters.")
              isValid = false
            }
            else if (!/\d/.test(password)) {
              setPasswordError("Password must contain at least one number.")
              isValid = false
            }

            if (!isValid) {
              return
            }

            try {
              await api.post(
                "/login",
                {
                  email: email,
                  password: password
                }
              )
              
              await login()
              
              console.log("Login successful")
              
              navigate("/dashboard")
              
            } catch (error) {
              setLoginError(
                error.response?.data?.detail || "Invalid email or password."
              )
            }
          }}
          className="space-y-5"
        >

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />

            {emailError && (
              <p className="mt-2 text-sm font-medium text-red-600">
                {emailError}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />

            {passwordError && (
              <p className="mt-2 text-sm font-medium text-red-600">
                {passwordError}
              </p>
            )}
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-blue-600 transition hover:text-blue-800 hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Login Error */}
          {loginError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {loginError}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-200"
          >
            Login to Account →
          </button>

        </form>

        {/* Register Link */}
        <div className="mt-8 border-t border-gray-100 pt-6 text-center">
          <p className="text-sm text-gray-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-blue-600 transition hover:text-blue-800 hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>

      </div>

      <p className="mt-6 text-center text-xs text-slate-500">
        © Academic Hub. Learn, Share & Grow Together.
      </p>

    </div>
  </div>
)

}

export default Login