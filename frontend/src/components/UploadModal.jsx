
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
    setSemesterId("")
    setSemesters([])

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

      alert(response.data.message)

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

  const selectClass =
    "w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 md:p-6">

      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Upload Document
        </h2>

        <p className="text-gray-500 mt-1">
          Share your study material with other students.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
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
            className="flex items-center w-full min-w-0 px-4 py-3 border border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition"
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
            <p className="text-sm text-green-600 mt-2">
              ✓ Selected file: {file.name}
            </p>
          )}
        </div>

        {/* Upload Button */}
        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition"
        >
          {uploading ? "Uploading..." : "Upload Document"}
        </button>

      </form>
    </div>
  )
}

export default UploadModal
