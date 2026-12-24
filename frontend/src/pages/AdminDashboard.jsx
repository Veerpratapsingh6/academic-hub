
import { useEffect, useState } from "react"
import api from "../api"

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get("/admin/analytics")
        setAnalytics(response.data)
      } catch (error) {
        setError("Failed to load analytics.")
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  const stats = [
    {
      label: "Total Users",
      value: analytics?.total_users ?? 0,
      description: "Registered members",
      icon: "users",
      color: "blue",
    },
    {
      label: "Total Documents",
      value: analytics?.total_documents ?? 0,
      description: "Uploaded resources",
      icon: "documents",
      color: "indigo",
    },
    {
      label: "Total Downloads",
      value: analytics?.total_downloads ?? 0,
      description: "Resource downloads",
      icon: "download",
      color: "violet",
    },
    {
      label: "Total Ratings",
      value: analytics?.total_ratings ?? 0,
      description: "Community ratings",
      icon: "star",
      color: "amber",
    },
    {
      label: "Total Comments",
      value: analytics?.total_comments ?? 0,
      description: "Community discussions",
      icon: "comments",
      color: "emerald",
    },
    {
      label: "Saved Documents",
      value: analytics?.total_saved_documents ?? 0,
      description: "Bookmarked resources",
      icon: "bookmark",
      color: "rose",
    },
  ]

  const iconPaths = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    documents: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),
    download: (
      <>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <path d="m7 10 5 5 5-5M12 15V3" />
      </>
    ),
    star: (
      <path d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6-5.4-2.84-5.4 2.84 1.03-6L3.27 9.35l6.03-.88L12 3z" />
    ),
    comments: (
      <>
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </>
    ),
    bookmark: (
      <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z" />
    ),
  }

  const colorStyles = {
    blue: {
      icon: "bg-blue-100 text-blue-600",
      accent: "from-blue-500 to-blue-600",
      hover: "hover:border-blue-200",
      glow: "group-hover:shadow-blue-100",
    },
    indigo: {
      icon: "bg-indigo-100 text-indigo-600",
      accent: "from-indigo-500 to-indigo-600",
      hover: "hover:border-indigo-200",
      glow: "group-hover:shadow-indigo-100",
    },
    violet: {
      icon: "bg-violet-100 text-violet-600",
      accent: "from-violet-500 to-violet-600",
      hover: "hover:border-violet-200",
      glow: "group-hover:shadow-violet-100",
    },
    amber: {
      icon: "bg-amber-100 text-amber-600",
      accent: "from-amber-500 to-amber-600",
      hover: "hover:border-amber-200",
      glow: "group-hover:shadow-amber-100",
    },
    emerald: {
      icon: "bg-emerald-100 text-emerald-600",
      accent: "from-emerald-500 to-emerald-600",
      hover: "hover:border-emerald-200",
      glow: "group-hover:shadow-emerald-100",
    },
    rose: {
      icon: "bg-rose-100 text-rose-600",
      accent: "from-rose-500 to-rose-600",
      hover: "hover:border-rose-200",
      glow: "group-hover:shadow-rose-100",
    },
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3l-8.48-14.14a2 2 0 0 0-3.42 0Z" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Unable to load analytics
          </h2>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
        </div>
      </div>
    )
  }

  const totalEngagement =
    analytics.total_downloads +
    analytics.total_ratings +
    analytics.total_comments +
    analytics.total_saved_documents

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 shadow-xl shadow-blue-200/50 sm:p-8 lg:p-10">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-indigo-400/20 blur-2xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                ADMIN CONTROL CENTER
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Admin Dashboard
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
                Monitor your Academic Hub platform, track community
                engagement and explore platform statistics.
              </p>
            </div>

            <div className="flex h-20 w-20 shrink-0 items-center justify-center self-start rounded-2xl border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur-md sm:self-center">
              <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4 6v5c0 5.1 3.4 9.3 8 10 4.6-.7 8-4.9 8-10V6l-8-3Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4" />
              </svg>
            </div>
          </div>
        </div>

        {/* Section Heading */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Platform Overview
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              Analytics & Statistics
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              A snapshot of your platform's overall performance.
            </p>
          </div>

          <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            Live data
          </span>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
          {stats.map((stat) => {
            const style = colorStyles[stat.color]

            return (
              <div
                key={stat.label}
                className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${style.hover} ${style.glow} sm:p-6`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">
                      {stat.label}
                    </p>

                    <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                      {Number(stat.value).toLocaleString("en-IN")}
                    </h3>
                  </div>

                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style.icon} transition-transform duration-300 group-hover:scale-110`}>
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {iconPaths[stat.icon]}
                    </svg>
                  </div>
                </div>

                <p className="mt-4 text-xs font-medium text-slate-400">
                  {stat.description}
                </p>

                <div className={`absolute bottom-0 left-0 h-1 w-full origin-left scale-x-0 bg-gradient-to-r ${style.accent} transition-transform duration-300 group-hover:scale-x-100`} />
              </div>
            )
          })}
        </div>

        {/* Platform Summary */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-white via-blue-50/70 to-indigo-50/70 p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Community Engagement
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Your platform is growing
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Combined downloads, ratings, comments and saved resources.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-white px-5 py-4 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 8-8M15 7h6v6" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Total Engagement
                </p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {totalEngagement.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-6 flex items-center gap-2 px-1 text-xs text-slate-400">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          <span>Analytics are fetched directly from the Academic Hub database.</span>
        </div>

      </div>
    </div>
  )
}

export default AdminDashboard
