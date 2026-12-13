
import { createContext, useContext, useEffect, useState } from "react"
import api from "../api"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await api.get("/auth/me")
        setIsLoggedIn(true)
      } catch (error) {
        setIsLoggedIn(false)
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

  const login = () => {
    setIsLoggedIn(true)
  }

  const logout = async () => {
    try {
      await api.post("/logout")
    } catch (error) {
      console.error("Logout failed:", error)
    } finally {
      setIsLoggedIn(false)
    }
  }

  return (
    <AuthContext.Provider
      value={{ isLoggedIn, isLoading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
