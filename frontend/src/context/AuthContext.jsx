
import { createContext, useContext, useEffect, useState } from "react"
import api from "../api"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get("/auth/me")
        setUser(response.data)
        console.log("Logged-in user:", response.data)
        setIsLoggedIn(true)
      } catch (error) {
        setIsLoggedIn(false)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()

    const handleUnauthorized = () => {
      setIsLoggedIn(false)
    }

    window.addEventListener("auth-unauthorized", handleUnauthorized)

    return () => {
      window.removeEventListener("auth-unauthorized", handleUnauthorized)
    }
  }, [])

  const login = async () => {
  try {
    const response = await api.get("/auth/me")
    setUser(response.data)
    setIsLoggedIn(true)
  } catch (error) {
    setUser(null)
    setIsLoggedIn(false)
  }
}

  const logout = async () => {
    try {
      await api.post("/logout")
    } catch (error) {
      console.error("Logout failed:", error)
    } finally {
      setIsLoggedIn(false)
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{ isLoggedIn, isLoading, user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
