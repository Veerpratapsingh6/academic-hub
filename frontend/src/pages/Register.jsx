import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import api from "../api"

function Register() {

  const navigate = useNavigate()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const [nameError, setNameError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-10 sm:px-6">

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/80 bg-white/90 p-6 shadow-xl shadow-slate-200/60 backdrop-blur-sm sm:p-8">

        <div className="text-center mb-8">

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Create Account
          </h1>
          
          <p className="mt-2 text-sm text-slate-500">
            Join the Academic Hub community
          </p>

        </div>

        <form
          onSubmit={async(e) => {
          e.preventDefault()

          setNameError("")
          setEmailError("")
          setPasswordError("")
      
          let isValid = true
      
          if (!name.trim()) {
            setNameError("Please enter your name.")
            isValid = false
          }
          else if (!/^[A-Za-z\s]+$/.test(name.trim())) {
            setNameError("Name must contain only letters and spaces.")
            isValid = false
          }
      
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
          else if (!/[A-Z]/.test(password)) {
            setPasswordError("Password must contain at least one capital letter.")
            isValid = false
          }
          else if (!/[a-z]/.test(password)) {
            setPasswordError("Password must contain at least one small letter.")
            isValid = false
          }
          else if (!/[0-9]/.test(password)) {
            setPasswordError("Password must contain at least one number.")
            isValid = false
          }
          else if (!/[^A-Za-z0-9]/.test(password)) {
            setPasswordError("Password must contain at least one special symbol.")
            isValid = false
          }

      
          if (!isValid) {
            return
          }

          try {

            const response = await api.post(
              "/register",
              {
                name: name,
                email: email,
                password: password
              }
            )
          
            console.log("Registration successful")
            console.log(response.data)

            navigate("/login")

          } catch (error) {

            console.log("Registration error:", error)
          
            if (error.response) {
          
              setEmailError(error.response.data.detail)
          
            } else {
          
              setEmailError("Something went wrong. Please try again.")
          
            }

          }
            }}
  className="space-y-5"
>

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />

            {nameError && (
              <p className="text-sm text-red-600 mt-1">
                {nameError}
              </p>
            )}

          </div>

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />

            {emailError && (
              <p className="text-sm text-red-600 mt-1">
                {emailError}
              </p>
            )}

          </div>

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
            
            <p className="mt-3 text-xs font-medium text-slate-600">
              Password must contain:
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-500">
              <li>• At least 8 characters</li>
              <li>• One uppercase letter (A-Z)</li>
              <li>• One lowercase letter (a-z)</li>
              <li>• One number (0-9)</li>
              <li>• One special symbol (@, #, !, etc.)</li>
            </ul>


            {passwordError && (
             <p className="text-sm text-red-600 mt-1">
               {passwordError}
              </p>
            )}

          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20"
          >
            Create Account
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-slate-500">

          Already have an account?{" "}

          <Link
            to="/login"
            className="font-semibold text-blue-600 transition hover:text-indigo-700 hover:underline"
          >
            Login
          </Link>

        </p>

      </div>

    </div>
  )
}

export default Register