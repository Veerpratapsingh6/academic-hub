
import { useEffect, useState } from "react"
import api from "../api"


function Profile() {

  const [user, setUser] = useState(null)

  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    year: "",
    college: ""
  })



useEffect(() => {
  api.get("/profile")
    .then((response) => {
      const profile = response.data.user

      setUser(profile)

      setFormData({
        name: profile.name || "",
        department: profile.department || "",
        year: profile.year || "",
        college: profile.college || "",
      })
    })
    .catch((error) => {
      console.log("Profile error:", error)
    })
}, [])



const [stats, setStats] = useState({
  uploaded_documents: 0
})

useEffect(() => {
  api.get("/dashboard/stats")
    .then((response) => {
      setStats(response.data)
    })
    .catch((error) => {
      console.log("Profile stats error:", error)
    })
}, [])


const handleSave = async (event) => {
  event.preventDefault()
  setSaving(true)
  setMessage("")

  try {
    const response = await api.put("/profile", formData)

    setUser(response.data.user)
    setFormData({
      name: response.data.user.name || "",
      department: response.data.user.department || "",
      year: response.data.user.year || "",
      college: response.data.user.college || ""
    })

    setIsEditing(false)
    setMessage("Profile updated successfully!")
  } catch (error) {
    const errorDetail = error.response?.data?.detail

  setMessage(
    typeof errorDetail === "string"
      ? errorDetail
      : "Unable to update profile. Please check your connection and try again."
  )
  } finally {
    setSaving(false)
  }
}


 
return (
  <div className="min-w-0 space-y-6">

    {/* Page Header */}
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-6 py-8 shadow-lg sm:px-8">
      <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/10" />
      <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-white/10" />

      <div className="relative">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-100">
          Account Settings
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          My Profile
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
          Manage your personal information and keep your academic profile up to date.
        </p>
      </div>
    </div>

    {/* Main Profile Card */}
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

      {/* Profile Banner */}
      <div className="h-28 bg-gradient-to-r from-slate-100 via-blue-50 to-indigo-100 sm:h-36" />

      <div className="px-5 pb-6 sm:px-8">

        {/* User Information */}
        <div className="-mt-12 flex flex-col items-center gap-5 sm:-mt-14 sm:flex-row sm:items-end">

          {/* Avatar */}
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-blue-600 to-indigo-700 text-3xl font-bold text-white shadow-lg sm:h-28 sm:w-28 sm:text-4xl">
            {user?.name
              ? user.name
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((word) => word[0].toUpperCase())
                  .join("")
              : "..."}
          </div>

          <div className="min-w-0 flex-1 text-center sm:pb-1 sm:text-left">
            <h2 className="break-words text-xl font-bold text-gray-900 sm:text-2xl">
              {user?.name || "Loading..."}
            </h2>

            <p className="mt-1 text-sm font-medium text-blue-600">
              {user?.department
                ? `${user.department} Student`
                : "Student"}
            </p>

            <p className="mt-1 break-words text-sm text-gray-500">
              {user?.college || "College / University not specified"}
            </p>
          </div>

          <button
            type="button"
            disabled={!user || saving}
            onClick={() => {
              setMessage("")

              if (isEditing) {
                setFormData({
                  name: user?.name || "",
                  department: user?.department || "",
                  year: user?.year || "",
                  college: user?.college || ""
                })
              }

              setIsEditing(!isEditing)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>{isEditing ? "✕" : "✎"}</span>
            {isEditing ? "Cancel Editing" : "Edit Profile"}
          </button>

        </div>

        {/* Edit Profile Form */}
        {isEditing && (
          <form
            onSubmit={handleSave}
            className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/40 p-5 sm:p-7"
          >
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-900">
                Edit Your Details
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Update your academic and personal information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({ ...formData, name: event.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Department
                </label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(event) =>
                    setFormData({ ...formData, department: event.target.value })
                  }
                  placeholder="e.g. Computer Science & Engineering"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Academic Year
                </label>
                <select
                  value={formData.year}
                  onChange={(event) =>
                    setFormData({ ...formData, year: event.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select Year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  College / University
                </label>
                <input
                  type="text"
                  value={formData.college}
                  onChange={(event) =>
                    setFormData({ ...formData, college: event.target.value })
                  }
                  placeholder="Enter your college or university"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  setMessage("")
                  setFormData({
                    name: user?.name || "",
                    department: user?.department || "",
                    year: user?.year || "",
                    college: user?.college || ""
                  })
                }}
                className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Success / Error Message */}
        {message && (
          <div
            role="status"
            className={`mt-6 flex items-start gap-3 rounded-xl border p-4 text-sm font-medium ${
              message.includes("successfully")
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <span className="text-lg">
              {message.includes("successfully") ? "✓" : "⚠"}
            </span>
            <p>{message}</p>
          </div>
        )}

        {/* Profile Information */}
        <div className="mt-9">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-gray-900">
              Personal Information
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Your registered account and academic details.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* Email */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-5 transition hover:border-blue-200 hover:bg-blue-50/40">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-xl">
                  ✉
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Email Address
                  </p>
                  <p className="mt-1 break-all text-sm font-bold text-gray-900">
                    {user?.email || "Loading..."}
                  </p>
                </div>
              </div>
            </div>

            {/* Department */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-5 transition hover:border-indigo-200 hover:bg-indigo-50/40">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-xl">
                  🎓
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Department
                  </p>
                  <p className="mt-1 break-words text-sm font-bold text-gray-900">
                    {user?.department || "Not specified"}
                  </p>
                </div>
              </div>
            </div>

            {/* Academic Year */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-5 transition hover:border-purple-200 hover:bg-purple-50/40">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-xl">
                  📅
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Academic Year
                  </p>
                  <p className="mt-1 text-sm font-bold text-gray-900">
                    {user?.year || "Not specified"}
                  </p>
                </div>
              </div>
            </div>

            {/* Uploaded Documents */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-5 transition hover:border-emerald-200 hover:bg-emerald-50/40">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-xl">
                  📚
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Documents Uploaded
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">
                    {stats.uploaded_documents}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  </div>
)

}

export default Profile
