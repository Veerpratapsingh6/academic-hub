
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import api from "../api"

function SavedDocuments() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirmDocumentId, setConfirmDocumentId] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionMessage, setActionMessage] = useState("")
  const [actionMessageType, setActionMessageType] = useState("success")

  useEffect(() => {
    const fetchSavedDocuments = async () => {
      try {
        const response = await api.get("/documents/saved")
        setDocuments(response.data.documents || [])
      } catch (error) {
        console.error("Failed to fetch saved documents:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchSavedDocuments()
  }, [])


  

const handleUnsave = async () => {

{actionMessage && (
  <div
    className={`fixed right-5 top-5 z-[110] flex items-center gap-3 rounded-xl border bg-white px-5 py-4 text-sm font-medium shadow-xl ${
      actionMessageType === "success"
        ? "border-green-200 text-green-700"
        : "border-red-200 text-red-700"
    }`}
  >
    <span className="text-lg">
      {actionMessageType === "success" ? "✓" : "⚠"}
    </span>
    {actionMessage}
  </div>
)}


  if (!confirmDocumentId) return

  setActionLoading(true)

  try {
    await api.delete(`/documents/${confirmDocumentId}/save`)

    setDocuments((previousDocuments) =>
      previousDocuments.filter((item) => item.id !== confirmDocumentId)
    )

    setConfirmDocumentId(null)
    setActionMessageType("success")
    setActionMessage("Document removed from saved collection.")
    setTimeout(() => setActionMessage(""), 2500)
  } catch (error) {
    console.error("Failed to unsave document:", error)
    setActionMessageType("error")
    setActionMessage(
      error.response?.data?.detail || "Failed to remove saved document."
    )
    setTimeout(() => setActionMessage(""), 2500)
  } finally {
    setActionLoading(false)
  }
}

  return (
    <div className="min-h-full min-w-0 bg-gray-50 p-4 sm:p-6 lg:p-8">

      {confirmDocumentId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
      
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl">
              🗑️
            </div>
      
            <h2 className="text-lg font-bold text-gray-900">
              Remove Saved Document?
            </h2>
      
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to remove this document from your saved collection?
              You can save it again anytime.
            </p>
      
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setConfirmDocumentId(null)}
                disabled={actionLoading}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
      
              <button
                onClick={handleUnsave}
                disabled={actionLoading}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading ? "Removing..." : "Yes, Remove"}
              </button>
            </div>
      
          </div>
        </div>
      )}
      
      {/* Page Header */}
      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-blue-600">
          YOUR PERSONAL LIBRARY
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Saved Documents
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Keep your important study materials in one place.
        </p>

        <div className="mt-5 h-px bg-gray-200" />
      </div>

      {/* Documents */}
      {documents.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
            ♡
          </div>

          <h2 className="text-lg font-semibold text-gray-900">
            No saved documents yet
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Save useful notes and study materials to find them here later.
          </p>

          <Link
            to="/documents"
            className="mt-6 rounded-xl bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            Explore Documents
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-gray-800">
              Your Collection
            </h2>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
              {documents.length}{" "}
              {documents.length === 1 ? "document" : "documents"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {documents.map((document) => (
              <div
                key={document.id}
                className="group min-w-0 rounded-2xl border border-gray-200 bg-white p-4 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-gray-200/60 sm:p-5"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                    📄
                  </div>

                  <span className="rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-500">
                    Saved
                  </span>
                </div>

                <h3 className="line-clamp-2 min-h-12 text-lg font-semibold leading-6 text-gray-900">
                  {document.title}
                </h3>

                <div className="mt-3">
                  <span className="inline-block max-w-full truncate rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                    {document.subject}
                  </span>
                </div>

                
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <Link
                    to={`/documents/${document.id}`}
                    className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
                  >
                    View Details →
                  </Link>
                
                 
                  <button
                    onClick={() => setConfirmDocumentId(document.id)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50"
                  >
                    Unsave
                  </button>
                  
                </div>

              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default SavedDocuments
