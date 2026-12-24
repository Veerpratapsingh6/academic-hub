import { Link } from "react-router-dom"
import UploadModal from "../components/UploadModal"
import { useEffect, useState, useRef } from "react"
import api from "../api"

function Dashboard() {

  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    uploaded_documents: 0,
    saved_documents: 0
  })
  const [recommendations, setRecommendations] = useState([])
  const [trending, setTrending] = useState([])
  const [myUploads, setMyUploads] = useState([])
  const [activities, setActivities] = useState([])
  const uploadSectionRef = useRef(null)
  const scrollToUpload = () => {
    uploadSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    })
  }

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

useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      const [
        recommendationsResponse,
        trendingResponse,
        uploadsResponse,
        activitiesResponse
      ] = await Promise.all([
        api.get("/recommendations"),
        api.get("/trending"),
        api.get("/my-uploads"),
        api.get("/my-activity")
      ])

      setRecommendations(recommendationsResponse.data)
      setTrending(trendingResponse.data)
      setMyUploads(uploadsResponse.data)
      setActivities(activitiesResponse.data)

    } catch (error) {
      console.error("Dashboard data error:", error)
    }
  }

  fetchDashboardData()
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

        <button
          type="button"
          onClick={scrollToUpload}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 cursor-pointer"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 16V4m0 0L7 9m5-5 5 5M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3"
            />
          </svg>
          Upload Document
        </button>
      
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

      

      {/* Recommended Resources */}
      <div className="mt-8">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-blue-600">
              PERSONALIZED FOR YOU
            </p>
            <h2 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
              Recommended Resources
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Discover useful study materials from your department.
            </p>
          </div>
          <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
            {recommendations.length} Resources
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 6v12m6-6H6" />
              </svg>
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              No recommendations yet
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              More resources will appear here as your department grows.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map((document) => (
              <div
                key={document.id}
                className="group flex flex-col rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/50 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M14 3v5h5 M9 14h6 M9 18h6" />
                    </svg>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-600 shadow-sm">
                    Recommended
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900 transition group-hover:text-blue-700">
                  {document.title}
                </h3>

                <p className="mt-1 text-sm font-medium text-blue-600">
                  {document.subject}
                </p>

                <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-gray-500">
                  {document.description || "Explore this study resource to support your learning."}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-blue-100 pt-4">
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-semibold text-yellow-600">
                      ★ {document.rating}
                    </span>
                    <span className="text-gray-400">
                      {document.downloads} downloads
                    </span>
                  </div>
                  <Link
                    to={`/documents/${document.id}`}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    View Resource →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Trending Resources */}
      <div className="mt-10">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-blue-600">
              POPULAR ON ACADEMIC HUB
            </p>
            <h2 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
              Trending Resources
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Study materials students are exploring the most.
            </p>
          </div>
          <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
            {trending.length} Trending
          </span>
        </div>

        {trending.length === 0 ? (
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3c1 3 4 4 4 8a4 4 0 1 1-8 0c0-2 1-4 2-5 0 3 2 3 2 5 2-2 2-5 0-8z" />
              </svg>
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Nothing trending yet
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Popular resources will appear here as students explore them.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trending.map((document, index) => (
              <div
                key={document.id}
                className="group flex flex-col rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/50 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3c1 3 4 4 4 8a4 4 0 1 1-8 0c0-2 1-4 2-5 0 3 2 3 2 5 2-2 2-5 0-8z" />
                    </svg>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-blue-600 shadow-sm">
                    #{index + 1} Popular
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900 transition group-hover:text-blue-700">
                  {document.title}
                </h3>

                <p className="mt-1 text-sm font-medium text-blue-600">
                  {document.subject}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-blue-50 bg-white/80 p-3">
                    <p className="text-xs text-gray-400">Rating</p>
                    <p className="mt-1 font-bold text-yellow-600">
                      ★ {document.rating}
                    </p>
                  </div>
                  <div className="rounded-xl border border-blue-50 bg-white/80 p-3">
                    <p className="text-xs text-gray-400">Downloads</p>
                    <p className="mt-1 font-bold text-gray-900">
                      {document.downloads}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/documents/${document.id}`}
                  className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Explore Resource →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Uploads */}
      <div className="mt-10">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-blue-600">
              YOUR CONTRIBUTIONS
            </p>
            <h2 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
              My Uploads
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage and revisit the resources you have shared.
            </p>
          </div>
          <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
            {myUploads.length} Documents
          </span>
        </div>

        {myUploads.length === 0 ? (
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 5v14m-7-7h14" />
              </svg>
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Start sharing your knowledge
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Upload your first study material to help other students.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {myUploads.map((document) => (
              <div
                key={document.id}
                className="group flex flex-col rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/50 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M14 3v5h5 M9 14h6 M9 18h6" />
                  </svg>
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900 transition group-hover:text-blue-700">
                  {document.title}
                </h3>

                <p className="mt-1 text-sm font-medium text-blue-600">
                  {document.subject}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-blue-100 pt-4">
                  <span className="text-sm text-gray-500">
                    {document.downloads} downloads
                  </span>
                  <Link
                    to={`/documents/${document.id}`}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    View Document →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="mt-10 mb-8">
        <div className="mb-5">
          <p className="text-xs font-bold tracking-[0.18em] text-blue-600">
            YOUR LEARNING JOURNEY
          </p>
          <h2 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
            Recent Activity
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            A timeline of your latest activities on Academic Hub.
          </p>
        </div>

        {activities.length === 0 ? (
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
              </svg>
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Your journey starts here
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Your uploads, downloads, ratings and other activities will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
            <div className="divide-y divide-blue-50">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 p-4 transition hover:bg-blue-50/50 sm:p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    {activity.activity_type === "upload" ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 16V4m-5 5 5-5 5 5M5 20h14" />
                      </svg>
                    ) : activity.activity_type === "download" ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 4v12m-5-5 5 5 5-5M5 20h14" />
                      </svg>
                    ) : activity.activity_type === "rating" ? (
                      <span className="text-xl">★</span>
                    ) : activity.activity_type === "comment" ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5z" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4z" />
                      </svg>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold capitalize text-gray-900">
                      {activity.activity_type}
                    </p>
                    <p className="mt-1 break-words text-sm text-gray-500">
                      {activity.document_title || "Academic Hub activity"}
                    </p>
                    <p className="mt-2 text-xs text-gray-400">
                      {new Date(activity.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>


      {/* Upload Document */}
      <div
        ref={uploadSectionRef}
        className="mt-6 min-w-0 scroll-mt-6 sm:mt-8"
      >
        <UploadModal />
      </div>

    </div>
  )
}

export default Dashboard