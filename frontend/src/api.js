
import axios from "axios"

const api = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true
})

api.interceptors.request.use((config) => {
  const csrfToken = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrf_token="))
    ?.split("=")[1]

  if (csrfToken) {
    config.headers["X-CSRF-Token"] = csrfToken
  }

  return config
})

let refreshPromise = null

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config

    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error)
    }

    const url = originalRequest.url

    // Login aur refresh errors par automatic logout nahi karna
    if (
      url === "/login" ||
      url === "/auth/refresh" ||
      url === "/logout"
    ) {
      return Promise.reject(error)
    }

    if (originalRequest._retry) {
      window.dispatchEvent(new Event("auth-unauthorized"))
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = api.post("/auth/refresh").finally(() => {
          refreshPromise = null
        })
      }

      await refreshPromise

      return api(originalRequest)

    } catch (refreshError) {
      window.dispatchEvent(new Event("auth-unauthorized"))
      return Promise.reject(refreshError)
    }
  }
)

export default api
