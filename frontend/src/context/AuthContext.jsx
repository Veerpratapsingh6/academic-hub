
import { createContext, useContext, useEffect, useState, useRef } from "react"
import api from "../api"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const authRequestId = useRef(0)

  useEffect(() => {
    const requestId = ++authRequestId.current
    let isActive = true

  const checkAuth = async () => {
    try {
      const response = await api.get("/auth/me")

      if (!isActive || requestId !== authRequestId.current) return

      setUser(response.data)
      setIsLoggedIn(true)

    } catch {
      if (!isActive || requestId !== authRequestId.current) return

      setIsLoggedIn(false)
      setUser(null)

    } finally {
      if (isActive && requestId === authRequestId.current) {
        setIsLoading(false)
      }
    }
  }

  checkAuth()

  const handleUnauthorized = () => {
    authRequestId.current++
    setIsLoggedIn(false)
    setUser(null)
    setIsLoading(false)
  }

  window.addEventListener("auth-unauthorized", handleUnauthorized)

 return () => {
  isActive = false
  window.removeEventListener("auth-unauthorized", handleUnauthorized)
}
}, [])



  const login = async () => {
  const requestId = ++authRequestId.current

  try {
    const response = await api.get("/auth/me")

    if (requestId !== authRequestId.current) return

    setUser(response.data)
    setIsLoggedIn(true)

  } catch (error) {
    if (requestId === authRequestId.current) {
      setUser(null)
      setIsLoggedIn(false)
    }

    throw error

  } finally {
    if (requestId === authRequestId.current) {
      setIsLoading(false)
    }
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
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
