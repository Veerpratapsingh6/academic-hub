import { useState,useEffect } from "react"
import { useLocation } from "react-router-dom"
import api from "../api"
import DocumentCard from "../components/DocumentCard"
import SearchBar from "../components/SearchBar"

function Documents() {
    const location = useLocation()
    const [search, setSearch] = useState("")
    const [departments, setDepartments] = useState([])
    const [semesters, setSemesters] = useState([])
    const [availableSubjects, setAvailableSubjects] = useState([])

    const [selectedDepartment, setSelectedDepartment] = useState(null)
    const [selectedSemester, setSelectedSemester] = useState(null)
    const [selectedSubject, setSelectedSubject] = useState(null)

    const [hierarchyLoading, setHierarchyLoading] = useState(false)

    const [subject, setSubject] = useState("")
    const [sortBy, setSortBy] = useState("default")
    const [minRating, setMinRating] = useState("0")
    const resetFilters = () => {
      setSearch("")
      setSubject("")
      setSortBy("default")
      setMinRating("0")
    }

    const [documents, setDocuments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [successMessage, setSuccessMessage] = useState(
      location.state?.successMessage || ""
    )
    
   const fetchDocuments = async () => {
  setLoading(true)

  try {
    const response = await api.get("/documents")
    setDocuments(response.data.documents)
    setError("")
  } catch (error) {
    setError(
      error.response?.data?.detail ||
      "Failed to load documents."
    )
  } finally {
    setLoading(false)
  }
}

useEffect(() => {
  if (!location.state?.successMessage) return

  const timer = setTimeout(() => {
    setSuccessMessage("")
  }, 2000)

  return () => clearTimeout(timer)
}, [location.state])

useEffect(() => {
  const timer = setTimeout(() => {
    fetchDocuments()
  }, 0)

  return () => clearTimeout(timer)
}, [])

useEffect(() => {
  const fetchDepartments = async () => {
    setHierarchyLoading(true)

    try {
      const response = await api.get("/departments")
      setDepartments(response.data.departments)
    } catch {
      setError("Failed to load departments.")
    } finally {
      setHierarchyLoading(false)
    }
  }

  fetchDepartments()
}, [])

useEffect(() => {
  if (!selectedDepartment) return

  const fetchSemesters = async () => {
    setHierarchyLoading(true)

    try {
      const response = await api.get(
        `/departments/${selectedDepartment.id}/semesters`
      )
      setSemesters(response.data.semesters)
    } catch {
      setError("Failed to load semesters.")
    } finally {
      setHierarchyLoading(false)
    }
  }

  fetchSemesters()
}, [selectedDepartment])


useEffect(() => {
  if (!selectedSemester) return

  const fetchSubjects = async () => {
    setHierarchyLoading(true)

    try {
      const response = await api.get(
        `/semesters/${selectedSemester.id}/subjects`
      )
      setAvailableSubjects(response.data.subjects)
      console.log("Subjects:", response.data.subjects)
    } catch {
      setError("Failed to load subjects.")
    } finally {
      setHierarchyLoading(false)
    }
  }

  fetchSubjects()
}, [selectedSemester])


  const subjects = [
  ...new Set(
    documents
      .map((document) => document.subject)
      .filter((item) => item !== "All")
  )
]
  const filteredDocuments = documents
  .filter((document) => {
    

    
  const searchTerm = search.trim().toLowerCase()
  
  const matchesSearch =
    document.title.toLowerCase().includes(searchTerm) ||
    document.subject.toLowerCase().includes(searchTerm) ||
    (document.description || "").toLowerCase().includes(searchTerm)


    const matchesSubject =
      subject === "" || document.subject === subject
    const matchesRating = document.rating >= Number(minRating)

    const isGlobalSearch =
      search.trim() !== "" || subject !== ""
    
   const matchesHierarchy =
  isGlobalSearch ||
  !selectedSubject ||
  document.subject_id === selectedSubject.id
    
    return (
      matchesSearch &&
      matchesSubject &&
      matchesRating &&
      matchesHierarchy
    )
  })
  .sort((a, b) => {

    if (sortBy === "rating") {
      return b.rating - a.rating
    }

    if (sortBy === "downloads") {
      return b.downloads - a.downloads
    }

    if (sortBy === "title") {
      return a.title.localeCompare(b.title)
    }

    return 0
  })

  const shouldShowDocuments =
  selectedSubject !== null ||
  search.trim() !== "" ||
  subject !== "All" ||
  minRating !== "0" ||
  sortBy !== "default"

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
    <div className="min-w-0 p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="mb-8 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-6 shadow-sm sm:p-8">
      
        <p className="text-xs font-bold tracking-[0.18em] text-blue-600">
          ACADEMIC RESOURCES
        </p>
      
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Documents
        </h1>
      
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
          Explore useful notes, study materials and academic resources.
        </p>

        {/* Department Selection */}
{!selectedDepartment && (
  <div className="my-6">
    <h2 className="text-xl font-bold text-gray-900 mb-4">
      Select Department
    </h2>

    {hierarchyLoading ? (
      <p className="text-gray-500">Loading departments...</p>
    ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {departments.map((department) => (
          <button
            key={department.id}
            onClick={() => {
              setSelectedDepartment(department)
              setSelectedSemester(null)
              setSelectedSubject(null)
              setSemesters([])
              setAvailableSubjects([])
            }}
            className="group flex min-h-24 items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 text-left font-semibold text-gray-800 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-50/70 hover:shadow-lg"
          >
            <span>{department.name}</span>
            <svg
              className="h-5 w-5 shrink-0 text-gray-400 transition-all group-hover:translate-x-1 group-hover:text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m9 18 6-6-6-6" />
            </svg>
          </button>
        ))}
      </div>
    )}
  </div>
)}

{/* Semester Selection */}
{selectedDepartment && !selectedSemester && (
  <div className="my-6">
    

<button
  type="button"
  onClick={() => {
    setSelectedDepartment(null)
    setSemesters([])
  }}
  title="Back to departments"
  aria-label="Back to departments"
  className="group mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 text-blue-600 shadow-sm transition-all duration-200 hover:-translate-x-1 hover:border-blue-200 hover:shadow-md active:scale-95"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
</button>


    <h2 className="text-xl font-bold mb-4">
      {selectedDepartment.name} — Select Semester
    </h2>

    {hierarchyLoading ? (
      <p className="text-gray-500">Loading semesters...</p>
    ) : (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {semesters.map((semester) => (
          <button
            key={semester.id}
            onClick={() => {
              setSelectedSemester(semester)
              setSelectedSubject(null)
              setAvailableSubjects([])
            }}
            className="group flex min-h-24 items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 font-semibold text-gray-800 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-50/70 hover:shadow-lg"
          >
            <span>{semester.name}</span>
            <svg
              className="h-5 w-5 shrink-0 text-gray-400 transition-all group-hover:translate-x-1 group-hover:text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m9 18 6-6-6-6" />
            </svg>
          </button>
        ))}
      </div>
    )}
  </div>
)}

{/* Subject Selection */}
{selectedSemester && !selectedSubject && (
  <div className="my-6">
   

<button
  type="button"
  onClick={() => {
    setSelectedSemester(null)
    setAvailableSubjects([])
  }}
  title="Back to semesters"
  aria-label="Back to semesters"
  className="group mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 text-blue-600 shadow-sm transition-all duration-200 hover:-translate-x-1 hover:border-blue-200 hover:shadow-md active:scale-95"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
</button>



    <h2 className="text-xl font-bold mb-4">
      {selectedSemester.name} — Select Subject
    </h2>

    {hierarchyLoading ? (
      <p className="text-gray-500">Loading subjects...</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {availableSubjects.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelectedSubject(item)}
            className="group flex min-h-24 items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 text-left font-semibold text-gray-800 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-50/70 hover:shadow-lg"
          >
            <span>{item.name}</span>
            <svg
              className="h-5 w-5 shrink-0 text-gray-400 transition-all group-hover:translate-x-1 group-hover:text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m9 18 6-6-6-6" />
            </svg>
          </button>
        ))}
      </div>
    )}
  </div>
)}

{/* Selected Subject */}
{selectedSubject && (
  <div className="my-6">
   
<button
  type="button"
  onClick={() => setSelectedSubject(null)}
  title="Back to subjects"
  aria-label="Back to subjects"
  className="group mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 text-blue-600 shadow-sm transition-all duration-200 hover:-translate-x-1 hover:border-blue-200 hover:shadow-md active:scale-95"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
</button>


    <h2 className="text-xl font-bold text-gray-900">
      {selectedSubject.name}
    </h2>
    <p className="text-gray-500 text-sm mt-1">
      {selectedDepartment.name} / {selectedSemester.name}
    </p>
  </div>
)}

       {shouldShowDocuments && (
          <SearchBar
            search={search}
            setSearch={setSearch}
          />
        )}


{shouldShowDocuments && (
  <>
    <div className="mb-8 grid grid-cols-1 gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:grid-cols-2 md:p-6">

      {/* Filter by Subject */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Filter by Subject
        </label>

        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 shadow-sm outline-none transition-all duration-200 hover:border-blue-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
        >
          <option value="">All Subjects</option>

          {subjects.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Sort By */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sort By
        </label>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 shadow-sm outline-none transition-all duration-200 hover:border-blue-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
        >
          <option value="default">Default</option>
          <option value="rating">Rating: High to Low</option>
          <option value="downloads">Downloads: High to Low</option>
          <option value="title">Title: A to Z</option>
        </select>
      </div>

      {/* Filter by Minimum Rating */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Minimum Rating
        </label>

        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 shadow-sm outline-none transition-all duration-200 hover:border-blue-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
        >
          <option value="0">All Ratings</option>
          <option value="1">1+ Stars</option>
          <option value="2">2+ Stars</option>
          <option value="3">3+ Stars</option>
          <option value="4">4+ Stars</option>
          <option value="5">5 Stars</option>
        </select>
      </div>
    </div>

    {/* Reset Filters */}
    <button
      type="button"
      onClick={resetFilters}
      className="mb-6 inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-100 hover:shadow-md active:scale-95"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 4v5h5M5.5 15a7 7 0 1 0 1.2-7.8L4 9"
        />
      </svg>
      Reset Filters
    </button>

    {/* Document Count */}
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-gray-800">
          Academic Resources
        </p>
        <p className="mt-0.5 text-xs text-gray-500">
          Browse your study materials
        </p>
      </div>
    
      <span className="shrink-0 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
        {loading ? "Loading..." : `${filteredDocuments.length} found`}
      </span>
    </div>
  </>
)}

      {/* Documents Grid */}
{shouldShowDocuments && (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3 lg:gap-6">

        {loading ? (
  <p className="col-span-full text-center text-gray-500">
    Loading documents...
  </p>
) : error ? (
  <p className="col-span-full text-center text-red-500">
    {error}
  </p>
) : filteredDocuments.length > 0 ? (
  filteredDocuments.map((document) => (
    <DocumentCard
  key={document.id}
  document={document}
  onDownloadSuccess={fetchDocuments}
/>
  ))
) : (

  <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gradient-to-b from-white to-gray-50 px-6 py-14 text-center shadow-sm">

  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
    <svg
      className="h-8 w-8"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l6 6v10a2 2 0 01-2 2z"
      />
    </svg>
  </div>

  <h2 className="text-xl font-bold text-gray-900">
    No Documents Found
  </h2>

  <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
    We couldn't find any documents matching your search.
    Try a different keyword or reset your filters.
  </p>

</div>

)}
      
      </div>
)}
    </div>
    </div>
    </>
  )
}

export default Documents