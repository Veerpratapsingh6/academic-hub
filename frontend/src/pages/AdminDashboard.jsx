
import { useEffect, useState } from "react"
import api from "../api"

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [userActionLoading, setUserActionLoading] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [actionMessage, setActionMessage] = useState("")
  const [actionMessageType, setActionMessageType] = useState("success")
  const [reports, setReports] = useState([])
  const [reportsLoading, setReportsLoading] = useState(true)
  const [reportFilter, setReportFilter] = useState("pending")
  const [reportActionLoading, setReportActionLoading] = useState(null)
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(true)
  const [activityFilter, setActivityFilter] = useState("all")
  const [activityError, setActivityError] = useState("")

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

  useEffect(() => {
  const fetchUsers = async () => {
    try {
      const response = await api.get("/admin/users")
      setUsers(response.data)
    } catch (error) {
      console.error("Failed to load users:", error)
    } finally {
      setUsersLoading(false)
    }
  }

  fetchUsers()
}, [])

useEffect(() => {
  const fetchCurrentUser = async () => {
    try {
      const response = await api.get("/profile")
      setCurrentUserId(response.data.id)
    } catch (error) {
      console.error("Failed to load current user:", error)
    }
  }

  fetchCurrentUser()
}, [])

 const filteredUsers = users.filter((user) => {
  const search = searchTerm.toLowerCase()

  return (
    user.name.toLowerCase().includes(search) ||
    user.email.toLowerCase().includes(search) ||
    String(user.id).includes(search) ||
    (user.department || "").toLowerCase().includes(search)
  )
})

const showActionMessage = (message, type = "success") => {
  setActionMessageType(type)
  setActionMessage(message)

  setTimeout(() => {
    setActionMessage("")
  }, 2500)
}

useEffect(() => {
  const fetchReports = async () => {
    setReportsLoading(true)

    try {
      const params = reportFilter === "all"
        ? {}
        : { status: reportFilter }

      const response = await api.get("/admin/reports", { params })

      setReports(response.data.reports || [])
    } catch (error) {
      console.error("Failed to load reports:", error)

      showActionMessage(
        error.response?.data?.detail || "Failed to load reports.",
        "error"
      )
    } finally {
      setReportsLoading(false)
    }
  }

  fetchReports()
}, [reportFilter])

const handleReportStatusChange = async (reportId, status) => {
  setReportActionLoading(reportId)

  try {
    await api.patch(`/admin/reports/${reportId}`, {
      status
    })

    setReports((prevReports) =>
      prevReports.map((report) =>
        report.id === reportId
          ? { ...report, status }
          : report
      )
    )

    showActionMessage(
      "Report status updated successfully.",
      "success"
    )
  } catch (error) {
    showActionMessage(
      error.response?.data?.detail || "Failed to update report status.",
      "error"
    )
  } finally {
    setReportActionLoading(null)
  }
}

useEffect(() => {
  const fetchActivities = async () => {
    setActivitiesLoading(true)
    setActivityError("")

    try {
      const params = activityFilter === "all"
        ? {}
        : { activity_type: activityFilter }

      const response = await api.get("/admin/activities", { params })

      setActivities(response.data.activities || [])
    } catch (error) {
      console.error("Failed to load activities:", error)

      setActivityError(
        error.response?.data?.detail ||
        "Failed to load activities."
      )
    } finally {
      setActivitiesLoading(false)
    }
  }

  fetchActivities()
}, [activityFilter])

const handleModerateReportTarget = async (report) => {
  const targetLabel = report.target_type === "document"
    ? "document"
    : "comment"

  const confirmed = window.confirm(
    `Are you sure you want to permanently delete this reported ${targetLabel}? This action cannot be undone.`
  )

  if (!confirmed) return

  setReportActionLoading(report.id)

  try {
    if (report.target_type === "document") {
      await api.delete(`/admin/documents/${report.target_id}`)
    } else {
      await api.delete(`/admin/comments/${report.target_id}`)
    }

    setReports((prevReports) =>
      prevReports.map((item) =>
        item.id === report.id
          ? { ...item, status: "resolved" }
          : item
      )
    )

    showActionMessage(
      `Reported ${targetLabel} deleted successfully.`,
      "success"
    )
  } catch (error) {
    showActionMessage(
      error.response?.data?.detail || `Failed to delete reported ${targetLabel}.`,
      "error"
    )
  } finally {
    setReportActionLoading(null)
  }
}

const handleStatusChange = async (userId, isActive) => {
  setUserActionLoading(userId)

  try {
    const response = await api.patch(
      `/admin/users/${userId}/status`,
      null,
      { params: { is_active: isActive } }
    )

    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId
          ? { ...user, is_active: response.data.is_active }
          : user
      )
    )

    showActionMessage(
      isActive
        ? "User account activated successfully."
        : "User account deactivated successfully."
    )
  } catch (error) {
    showActionMessage(
      error.response?.data?.detail || "Failed to update user status.",
      "error"
    )
  } finally {
    setUserActionLoading(null)
  }
}

const handleRoleChange = async (userId, role) => {
  setUserActionLoading(userId)

  try {
    const response = await api.patch(
      `/admin/users/${userId}/role`,
      null,
      { params: { role } }
    )

    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId
          ? { ...user, role: response.data.role }
          : user
      )
    )

    showActionMessage("User role updated successfully.")
  } catch (error) {
    showActionMessage(
      error.response?.data?.detail || "Failed to update user role.",
      "error"
    )
  } finally {
    setUserActionLoading(null)
  }
}
  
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
    label: "Total Uploads",
    value: analytics?.total_uploads ?? 0,
    description: "Total upload activities",
    icon: "upload",
    color: "emerald",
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
  {
    label: "Active Users",
    value: analytics?.active_users ?? 0,
    description: "Users with recorded activities",
    icon: "users",
    color: "blue",
  },
  {
    label: "Total Activities",
    value: analytics?.total_activities ?? 0,
    description: "Recorded platform activities",
    icon: "activity",
    color: "indigo",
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

    upload: (
      <>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <path d="m17 8-5-5-5 5M12 3v12" />
      </>
    ),
    activity: (
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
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
      {actionMessage && (
        <div
          className={`fixed right-5 top-5 z-[100] flex items-center gap-3 rounded-xl border px-5 py-4 shadow-xl animate-in slide-in-from-right duration-300 ${
            actionMessageType === "success"
              ? "border-emerald-200 bg-white text-emerald-700"
              : "border-red-200 bg-white text-red-600"
          }`}
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full ${
              actionMessageType === "success"
                ? "bg-emerald-100"
                : "bg-red-100"
            }`}
          >
            {actionMessageType === "success" ? "✓" : "!"}
          </div>
      
          <p className="text-sm font-semibold">
            {actionMessage}
          </p>
        </div>
      )}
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


       {/* Most Active Users */}
       <section className="mt-8 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-indigo-50 p-6 shadow-sm">
       
         <div className="mb-6">
           <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
             Community Insights
           </p>
       
           <h2 className="mt-1 text-2xl font-bold text-gray-900">
             Most Active Users
           </h2>
       
           <p className="mt-1 text-sm text-gray-500">
             Top 5 users based on their recorded platform activities.
           </p>
         </div>
       
         {!analytics ? (
           <p className="rounded-xl bg-white p-6 text-center text-sm text-gray-500">
             Loading user insights...
           </p>
         ) : analytics.most_active_users?.length === 0 ? (
           <p className="rounded-xl bg-white p-6 text-center text-sm text-gray-500">
             No user activity available yet.
           </p>
         ) : (
           <div className="space-y-3">
             {analytics.most_active_users?.map((user, index) => (
               <div
                 key={user.user_id}
                 className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
               >
                 <div className="flex items-center gap-3">
                   <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                     #{index + 1}
                   </div>
       
                   <div className="min-w-0">
                     <p className="font-bold text-gray-900">
                       {user.name}
                     </p>
       
                     <p className="break-all text-xs text-gray-500">
                       {user.email}
                     </p>
                   </div>
                 </div>
       
                 <div className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
                   {user.activity_count.toLocaleString("en-IN")} Activities
                 </div>
               </div>
             ))}
           </div>
         )}
       </section>


{/* Most Popular Documents */}
<section className="mt-8 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-indigo-50 p-6 shadow-sm">

  <div className="mb-6">
    <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
      Resource Insights
    </p>

    <h2 className="mt-1 text-2xl font-bold text-gray-900">
      Most Popular Documents
    </h2>

    <p className="mt-1 text-sm text-gray-500">
      Top 5 documents ranked by total downloads.
    </p>
  </div>

  {!analytics ? (
    <p className="rounded-xl bg-white p-6 text-center text-sm text-gray-500">
      Loading document insights...
    </p>
  ) : analytics.most_popular_documents?.length === 0 ? (
    <p className="rounded-xl bg-white p-6 text-center text-sm text-gray-500">
      No documents available yet.
    </p>
  ) : (
    <div className="space-y-3">
      {analytics.most_popular_documents?.map((document, index) => (
        <div
          key={document.document_id}
          className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 font-bold text-indigo-700">
              #{index + 1}
            </div>

            <div className="min-w-0">
              <p className="break-words font-bold text-gray-900">
                {document.title}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Document ID: {document.document_id}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700">
            {Number(document.downloads).toLocaleString("en-IN")} Downloads
          </div>
        </div>
      ))}
    </div>
  )}
</section>


{/* Activity Trends */}
<section className="mt-8 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-indigo-50 p-6 shadow-sm">

  <div className="mb-6">
    <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
      Platform Performance
    </p>

    <h2 className="mt-1 text-2xl font-bold text-gray-900">
      Activity Trends
    </h2>

    <p className="mt-1 text-sm text-gray-500">
      Daily user activity across the platform.
    </p>
  </div>

  {!analytics ? (
    <p className="rounded-xl bg-white p-6 text-center text-sm text-gray-500">
      Loading activity trends...
    </p>
  ) : analytics.activity_trends?.length === 0 ? (
    <p className="rounded-xl bg-white p-6 text-center text-sm text-gray-500">
      No activity trends available yet.
    </p>
  ) : (
    <div className="rounded-xl border border-blue-100 bg-white p-5">
      <div className="space-y-5">
        {analytics.activity_trends?.map((item) => {
          const maxCount = Math.max(
            ...analytics.activity_trends.map((trend) => trend.count),
            1
          )

          const percentage = (item.count / maxCount) * 100

          return (
            <div key={item.date}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-gray-700">
                  {new Date(`${item.date}T00:00:00`).toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>

                <span className="text-sm font-bold text-blue-700">
                  {item.count.toLocaleString("en-IN")} Activities
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-blue-50">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )}
</section>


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

       
{/* Reports Management */}
<section className="mt-8 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-indigo-50 p-6 shadow-sm">

  {/* Section Header */}
  <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
    <div>
      <p className="mb-1 text-xs font-bold uppercase tracking-widest text-blue-600">
        Content Moderation
      </p>

      <h2 className="text-2xl font-bold text-gray-900">
        Reports Management
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Review and manage reported documents and comments.
      </p>
    </div>

    <select
      value={reportFilter}
      onChange={(e) => setReportFilter(e.target.value)}
      className="rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
    >
      <option value="pending">Pending Reports</option>
      <option value="reviewed">Reviewed Reports</option>
      <option value="resolved">Resolved Reports</option>
      <option value="rejected">Rejected Reports</option>
      <option value="all">All Reports</option>
    </select>
  </div>

  {/* Reports Content */}
  {reportsLoading ? (
    <div className="rounded-xl border border-blue-100 bg-white py-12 text-center">
      <p className="text-sm font-medium text-gray-500">
        Loading reports...
      </p>
    </div>
  ) : reports.length === 0 ? (
    <div className="rounded-xl border border-blue-100 bg-white px-4 py-12 text-center shadow-sm">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
        ⚑
      </div>

      <h3 className="text-base font-bold text-gray-800">
        No Reports Found
      </h3>

      <p className="mt-1 text-sm text-gray-500">
        There are no reports available in this category.
      </p>
    </div>
  ) : (
    <div className="space-y-4">
      {reports.map((report) => (
        <div
          key={report.id}
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
        >
          {/* Report Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold capitalize text-blue-700">
                {report.target_type}
              </span>

              <span
                className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${
                  report.status === "pending"
                    ? "bg-amber-50 text-amber-700"
                    : report.status === "reviewed"
                    ? "bg-blue-50 text-blue-700"
                    : report.status === "resolved"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {report.status}
              </span>
            </div>

            <span className="text-xs font-semibold text-gray-400">
              Report #{report.id}
            </span>
          </div>

          {/* Report Details */}
          <div className="mt-4 space-y-3 text-sm text-gray-600">

            <div>
              <span className="font-semibold text-gray-800">
                Reported by:
              </span>{" "}
              {report.reporter_name}
            </div>

            <div>
              <span className="font-semibold text-gray-800">
                Content owner:
              </span>{" "}
              {report.target_owner || "Unknown"}
            </div>

            <div>
              <span className="font-semibold text-gray-800">
                Reported content:
              </span>

              <p className="mt-1 break-words rounded-lg bg-gray-50 p-3 text-gray-700">
                {report.target_content || "Content no longer exists"}
              </p>
            </div>

            <div>
              <span className="font-semibold text-gray-800">
                Reason:
              </span>{" "}
              {report.reason}
            </div>

            {report.description && (
              <div>
                <span className="font-semibold text-gray-800">
                  Additional details:
                </span>

                <p className="mt-1 rounded-lg bg-gray-50 p-3 text-gray-600">
                  {report.description}
                </p>
              </div>
            )}
          </div>

          {/* Report Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">

            <select
              value={report.status}
              disabled={
                reportActionLoading === report.id ||
                report.status === "rejected" ||
                report.status === "resolved"
              }
              onChange={(e) =>
                handleReportStatusChange(report.id, e.target.value)
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-semibold text-gray-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-60"
            >
              <option value="pending" disabled>
                Pending
              </option>
              <option value="reviewed">
                Reviewed
              </option>
              <option value="resolved">
                Resolved
              </option>
              <option value="rejected">
                Rejected
              </option>
            </select>

            <button
              type="button"
              disabled={
                reportActionLoading === report.id ||
                !report.target_content
              }
              onClick={() => handleModerateReportTarget(report)}
              className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {reportActionLoading === report.id
                ? "Processing..."
                : `Delete ${report.target_type}`}
            </button>

          </div>
        </div>
      ))}
    </div>
  )}
</section>



{/* Activity Monitoring */}
<section className="mt-8 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-indigo-50 p-6 shadow-sm">

  {/* Header */}
  <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
    <div>
      <p className="mb-1 text-xs font-bold uppercase tracking-widest text-blue-600">
        Platform Insights
      </p>

      <h2 className="text-2xl font-bold text-gray-900">
        Activity Monitoring
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Monitor recent activities performed by platform users.
      </p>
    </div>

    <select
      value={activityFilter}
      onChange={(e) => setActivityFilter(e.target.value)}
      className="rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
    >
      <option value="all">All Activities</option>
      <option value="upload">Uploads</option>
      <option value="download">Downloads</option>
      <option value="rating">Ratings</option>
      <option value="comment">Comments</option>
      <option value="save">Saved Documents</option>
    </select>
  </div>

  {/* Activity List */}
  {activitiesLoading ? (
    <div className="rounded-xl border border-blue-100 bg-white py-12 text-center">
      <p className="text-sm font-medium text-gray-500">
        Loading activities...
      </p>
    </div>
  ) : activityError ? (
    <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-8 text-center">
      <p className="text-sm font-semibold text-red-600">
        {activityError}
      </p>
    </div>
  ) : activities.length === 0 ? (
    <div className="rounded-xl border border-blue-100 bg-white px-4 py-12 text-center shadow-sm">
      <h3 className="text-base font-bold text-gray-800">
        No Activities Found
      </h3>

      <p className="mt-1 text-sm text-gray-500">
        No user activities are available in this category.
      </p>
    </div>
  ) : (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg">
              {activity.activity_type === "upload" && "📤"}
              {activity.activity_type === "download" && "📥"}
              {activity.activity_type === "rating" && "⭐"}
              {activity.activity_type === "comment" && "💬"}
              {activity.activity_type === "save" && "🔖"}
            </div>

            <div className="min-w-0">
              <p className="font-bold text-gray-900">
                {activity.user_name}
              </p>

              <p className="mt-0.5 text-xs text-gray-500">
                {activity.user_email}
              </p>

              <p className="mt-2 text-sm text-gray-600">
                <span className="font-semibold capitalize text-blue-700">
                  {activity.activity_type}
                </span>

                {activity.document_title && (
                  <>
                    {" "}on{" "}
                    <span className="font-semibold text-gray-800">
                      {activity.document_title}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-left sm:text-right">
            <p className="text-xs font-semibold text-gray-400">
              Activity #{activity.id}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {activity.created_at
                ? new Date(activity.created_at).toLocaleString()
                : "Date unavailable"}
            </p>
          </div>
        </div>
      ))}
    </div>
  )}
</section>


                {/* User Management */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
          <div className="border-b border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Administration
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  User Management
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage platform users, roles and account access.
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Total Users</p>
                <p className="text-2xl font-extrabold text-blue-700">
                  {users.length}
                </p>
              </div>
            </div>

            <div className="relative mt-5">
              <svg
                className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m16 16 4 4" />
              </svg>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, ID or department..."
                className="w-full rounded-xl border border-blue-100 bg-white py-3 pl-12 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            {usersLoading ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading users...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No users found.
              </div>
            ) : (
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Department</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Account Control</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="transition hover:bg-blue-50/40">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">
                          {user.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {user.email}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          ID: {user.id}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {user.department || "Not specified"}
                      </td>

                      <td className="px-6 py-4">
                        <select
                          value={user.role}
                          disabled={
                            userActionLoading === user.id ||
                            user.id === currentUserId
                          }
                          onChange={(e) =>
                            handleRoleChange(user.id, e.target.value)
                          }
                          className="rounded-lg border border-blue-100 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-blue-400 disabled:opacity-50"
                        >
                          <option value="student">Student</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            user.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          <span
                            className={`mr-2 h-1.5 w-1.5 rounded-full ${
                              user.is_active
                                ? "bg-emerald-500"
                                : "bg-red-500"
                            }`}
                          />
                          {user.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <button
                          type="button"
                          disabled={
                            userActionLoading === user.id ||
                            user.id === currentUserId
                          }
                          onClick={() =>
                            handleStatusChange(user.id, !user.is_active)
                          }
                          className={`rounded-lg px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.is_active
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                          }`}
                        >
                          {userActionLoading === user.id
                            ? "Updating..."
                            : user.is_active
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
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
