import UploadModal from "../components/UploadModal"
import { useEffect,useState } from "react"
import api from "../api"

function Dashboard() {

  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    uploaded_documents: 0,
    saved_documents: 0
  })

  useEffect(() => {
  api.get("/profile")
    .then((response) => {
      console.log("Profile data:", response.data)
      setUser(response.data.user)
    })
    .catch((error) => {
      console.log("Profile error:", error)
    })
}, [])

useEffect(() => {
  api.get("/dashboard/stats")
    .then((response) => {
      setStats(response.data)
    })
    .catch((error) => {
      console.log("Dashboard stats error:", error)
    })
}, [])
  return (
    <div className="min-w-0 p-4 sm:p-6 lg:p-8">

      <div className="mb-8 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-6 shadow-sm sm:p-8">
      
        <p className="text-xs font-bold tracking-[0.18em] text-blue-600">
          STUDENT DASHBOARD
        </p>
      
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Welcome back, {user?.name || "Student"}!
        </h1>
      
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
          Here's an overview of your academic activity.
        </p>
      
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">

        <div className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg md:p-6">
          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-500">
              Uploaded Documents
            </p>
        
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M14 3v5h5 M9 14h6 M9 18h6"
                />
              </svg>
            </div>
          </div>
        
          <h2 className="mt-5 text-3xl font-bold text-gray-900">
            {stats.uploaded_documents}
          </h2>
        
          <p className="mt-1 text-sm text-gray-400">
            Total documents uploaded
          </p>
        </div>

        <div className="group rounded-2xl border border-green-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg md:p-6">
          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-500">
              Saved Documents
            </p>
        
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600 transition group-hover:bg-green-600 group-hover:text-white">
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4z"
                />
              </svg>
            </div>
          </div>
        
          <h2 className="mt-5 text-3xl font-bold text-gray-900">
            {stats.saved_documents}
          </h2>
        
          <p className="mt-1 text-sm text-gray-400">
            Documents saved for later
          </p>
        </div>

        <div className="group rounded-2xl border border-purple-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg md:p-6">
          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-500">
              Contributions
            </p>
        
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600 transition group-hover:bg-purple-600 group-hover:text-white">
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M12 5v14 M5 12h14"
                />
              </svg>
            </div>
          </div>
        
          <h2 className="mt-5 text-3xl font-bold text-gray-900">
            {stats.contributions ?? 0}
          </h2>
        
          <p className="mt-1 text-sm text-gray-400">
            Your academic contributions
          </p>
        </div>

      </div>

      {/* Upload Document */}
      <div className="mt-6 min-w-0 sm:mt-8">
        <UploadModal />
      </div>

    </div>
  )
}

export default Dashboard