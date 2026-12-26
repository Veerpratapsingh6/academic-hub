
import { useEffect, useState } from "react"
import api from "../api"

function UploadModal() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [file, setFile] = useState(null)
  const [error, setError] = useState("")

  const [departments, setDepartments] = useState([])
  const [semesters, setSemesters] = useState([])

  const [departmentId, setDepartmentId] = useState("")
  const [semesterId, setSemesterId] = useState("")
  const [subject, setSubject] = useState("")

  const [loadingDepartments, setLoadingDepartments] = useState(true)
  const [loadingSemesters, setLoadingSemesters] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")

  // Load departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await api.get("/departments")
        setDepartments(response.data.departments)
      } catch {
        setError("Could not load departments.")
      } finally {
        setLoadingDepartments(false)
      }
    }

    fetchDepartments()
  }, [])

  // Load semesters when department changes
  useEffect(() => {
    if (!departmentId) return

    const fetchSemesters = async () => {
      setLoadingSemesters(true)

      try {
        const response = await api.get(
          `/departments/${departmentId}/semesters`
        )
        setSemesters(response.data.semesters)
      } catch {
        setError("Could not load semesters.")
      } finally {
        setLoadingSemesters(false)
      }
    }

    fetchSemesters()
  }, [departmentId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (!title.trim()) {
      setError("Please enter a document title.")
      return
    }

    if (!departmentId || !semesterId || !subject.trim()) {
      setError("Please select department, semester and enter subject.")
      return
    }

    if (!description.trim()) {
      setError("Please enter a description.")
      return
    }

    if (!file) {
      setError("Please select a document.")
      return
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ]

    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, DOC and DOCX files are allowed.")
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("File size must not exceed 50 MB.")
      return
    }

    const formData = new FormData()
    formData.append("title", title.trim())
    formData.append("department_id", departmentId)
    formData.append("semester_id", semesterId)
    formData.append("subject", subject.trim())
    formData.append("description", description.trim())
    formData.append("file", file)

    setUploading(true)

    try {
      const response = await api.post("/documents/upload", formData)

      setSuccessMessage(response.data.message || "Document uploaded successfully!")

      setTitle("")
      setDepartmentId("")
      setSemesterId("")
      setSubject("")
      setSemesters([])
      setDescription("")
      setFile(null)

      const fileInput = document.getElementById("document-file")
      if (fileInput) {
        fileInput.value = ""
      }

    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "Document upload failed. Please try again."
      )
    } finally {
      setUploading(false)
    }
  }

  useEffect(() => {
  if (!successMessage) return

  const timer = setTimeout(() => {
    setSuccessMessage("")
  }, 2000)

  return () => clearTimeout(timer)
}, [successMessage])

  const selectClass =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-blue-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"

  return (
    <>
    {successMessage && (
      <div className="fixed right-5 top-5 z-[100] flex items-center gap-3 rounded-xl border border-green-200 bg-white px-5 py-4 text-sm font-medium text-green-700 shadow-xl">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100">
          ✓
        </span>
        {successMessage}
      </div>
    )}
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-md md:p-6">

      <div className="mb-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 -mx-4 -mt-4 px-4 py-6 md:-mx-6 md:-mt-6 md:px-6">
       <h2 className="text-2xl font-bold tracking-tight text-gray-900">
          Upload Document
        </h2>
        
        <p className="mt-2 text-sm leading-6 text-gray-500">
          Share your study material with other students.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700 shadow-sm">
            {error}
          </div>
        )}

        {/* Document Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Document Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter document title"
            className={selectClass}
          />
        </div>

        {/* Department */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Department
          </label>

          <select
            value={departmentId}
            onChange={(e) => {
              setError("")
              setSemesterId("")
              setSemesters([])
              setDepartmentId(e.target.value)
            }}
            className={selectClass}
            disabled={loadingDepartments}
          >
            <option value="">
              {loadingDepartments
                ? "Loading departments..."
                : "Select Department"}
            </option>

            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </div>

        {/* Semester */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Semester
          </label>

          <select
            value={semesterId}
            onChange={(e) => {
              setError("")
              setSemesterId(e.target.value)
            }}
            className={selectClass}
            disabled={!departmentId || loadingSemesters}
          >
            <option value="">
              {loadingSemesters
                ? "Loading semesters..."
                : "Select Semester"}
            </option>

            {semesters.map((semester) => (
              <option key={semester.id} value={semester.id}>
                {semester.name}
              </option>
            ))}
          </select>
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subject
          </label>

          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Enter subject name"
            className={selectClass}
            disabled={!semesterId}
          />

          <p className="text-sm text-gray-500 mt-2">
            Enter an existing subject or add a new one.
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            placeholder="Describe your document"
            className={selectClass}
          />
        </div>

        {/* File */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Document
          </label>

          <label
            htmlFor="document-file"
            className="flex min-h-16 w-full min-w-0 items-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-4 py-4 cursor-pointer transition-all duration-200 hover:border-blue-500 hover:bg-blue-50"
          >
            <span className="text-gray-700 truncate">
              {file ? file.name : "Choose File"}
            </span>
          </label>

          <input
            id="document-file"
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setFile(e.target.files[0] || null)}
            className="hidden"
          />

          {file && (
            <div className="mt-3 flex min-w-0 items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-700">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold">
                ✓
              </span>
              <span className="min-w-0 truncate">
                Selected file: {file.name}
              </span>
            </div>
          )}
        </div>

        {/* Upload Button */}
        <button
          type="submit"
          disabled={uploading}
          className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3.5 font-semibold text-white shadow-md shadow-blue-200 transition-all duration-300 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-200 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? "Uploading..." : "Upload Document"}
        </button>

      </form>
    </div>
    </>
  )
}

export default UploadModal
