import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import { useState, useEffect, useRef, useCallback } from "react"
import { Document as PdfDocument, Page, pdfjs } from "react-pdf"
import { useInView } from "react-intersection-observer"
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"
import api from "../api"
import Comment from "../components/Comment"

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString()
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"
import "katex/dist/katex.min.css"


function ScrollablePdfPage({
  pageNumber,
  scale,
  onPageVisible,
  pdfViewerRef,
}) {
  const { ref, inView } = useInView({
    rootMargin: "500px 0px",
    triggerOnce: true,
  })
  
const { ref: visibilityRef, inView: isPageVisible } = useInView({
  root: null,
  threshold: 0.5,
})


useEffect(() => {
  if (!isPageVisible) return

  const viewer = pdfViewerRef?.current
  const pageElement = window.document.getElementById(
    `pdf-page-${pageNumber}`
  )

  if (!viewer || !pageElement) return

  const viewerRect = viewer.getBoundingClientRect()
  const pageRect = pageElement.getBoundingClientRect()

  const visibleTop = Math.max(pageRect.top, viewerRect.top)
  const visibleBottom = Math.min(pageRect.bottom, viewerRect.bottom)
  const visibleHeight = Math.max(0, visibleBottom - visibleTop)

  if (visibleHeight > 0) {
    onPageVisible(pageNumber)
  }
}, [isPageVisible, pageNumber, onPageVisible, pdfViewerRef])


 
  
return (
    <div
  id={`pdf-page-${pageNumber}`}
  ref={(node) => {
    ref(node)
    visibilityRef(node)
  }}
  className="mb-5 flex min-h-[200px] items-start justify-center scroll-mt-4"
>

      {inView ? (
        <Page
          pageNumber={pageNumber}
          scale={scale}
          renderTextLayer={true}
          renderAnnotationLayer={true}
          className="w-fit shadow-md"
        />
      ) : (
        <div className="flex min-h-[200px] w-full items-center justify-center text-sm text-gray-400">
          Page {pageNumber}
        </div>
      )}
    </div>
  )
}




function DocumentDetails() {

  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [document, setDocument] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [currentUserRole, setCurrentUserRole] = useState("student")
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showDeleteCommentModal, setShowDeleteCommentModal] = useState(false)
  const [selectedCommentId, setSelectedCommentId] = useState(null)
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportTarget, setReportTarget] = useState(null)
  const [reportReason, setReportReason] = useState("")
  const [reportDescription, setReportDescription] = useState("")
  const [actionLoading, setActionLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    title: "",
    subject: "",
    description: ""
  })
  const [actionMessage, setActionMessage] = useState("")
  const [actionMessageType, setActionMessageType] = useState("success")
  const [actionError, setActionError] = useState("")
  const [previewUrl, setPreviewUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  
  // PDF Viewer state
  const [numPages, setNumPages] = useState(0)
  const pdfViewerRef = useRef(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [targetPage, setTargetPage] = useState("1")
  const [pendingCitationPage, setPendingCitationPage] = useState(null)
  const [scale, setScale] = useState(1)
  const [pdfSearch, setPdfSearch] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [saved, setSaved] = useState(false)
  const [comment, setComment] = useState("")
  const [comments, setComments] = useState([])
  const [ratingData, setRatingData] = useState({
    average_rating: 0,
    total_ratings: 0,
    user_rating: null
  })
  
  const [selectedRating, setSelectedRating] = useState(0)
  const [ratingLoading, setRatingLoading] = useState(false)
  // Ask the Document state
  const [aiQuestion, setAiQuestion] = useState("")
  const [aiAnswer, setAiAnswer] = useState("")
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState("")
  const [aiMessages, setAiMessages] = useState([])
  const [conversationId, setConversationId] = useState(null)
  const [conversations, setConversations] = useState([])
  const documentConversations = conversations.filter(
    (item) => item.document_id === Number(id)
  )
  const [studyMode, setStudyMode] = useState("summary")
  const [studyTopic, setStudyTopic] = useState("")
  const [studyCount, setStudyCount] = useState(5)
  const [studyAnswer, setStudyAnswer] = useState("")
  const [studySources, setStudySources] = useState([])
  const [studyLoading, setStudyLoading] = useState(false)
  const [studyError, setStudyError] = useState("")


  const handlePageVisible = useCallback((visiblePage) => {
  setPageNumber(visiblePage)
  setTargetPage(String(visiblePage))
}, [])

  const handlePdfLoadSuccess = ({ numPages }) => {
  setNumPages(numPages)
  setPageNumber(1)
  setTargetPage("1")
}

  const goToPreviousPage = () => {
    if (pageNumber > 1) {
      scrollToPdfPage(pageNumber - 1)
    }
  }

  


const scrollToPdfPage = (targetPage) => {
  const viewer = pdfViewerRef.current
  const pageElement = window.document.getElementById(
    `pdf-page-${targetPage}`
  )

  if (!viewer || !pageElement) return

  const viewerRect = viewer.getBoundingClientRect()
  const pageRect = pageElement.getBoundingClientRect()
  const viewerStyle = window.getComputedStyle(viewer)
  const viewerPaddingTop = parseFloat(viewerStyle.paddingTop) || 0

  const targetPosition =
    viewer.scrollTop +
    pageRect.top -
    viewerRect.top -
    viewer.clientTop -
    viewerPaddingTop

  setPageNumber(targetPage)
  setTargetPage(String(targetPage))

  viewer.scrollTo({
    top: targetPosition,
    behavior: "auto",
  })
}

useEffect(() => {
  if (!numPages || !pendingCitationPage) return

  if (pendingCitationPage < 1 || pendingCitationPage > numPages) {
    setPendingCitationPage(null)
    return
  }

  scrollToPdfPage(pendingCitationPage)
  setPendingCitationPage(null)
}, [numPages, pendingCitationPage])


  const goToNextPage = () => {
    if (pageNumber < numPages) {
    scrollToPdfPage(pageNumber + 1)
    }
  }

  const zoomIn = () => {
    setScale((previousScale) => Math.min(previousScale + 0.2, 2.5))
  }

  const zoomOut = () => {
    setScale((previousScale) => Math.max(previousScale - 0.2, 0.6))
  }

  

  const handlePdfSearch = async () => {
    const query = pdfSearch.trim().toLowerCase().replace(/\s+/g, " ")
  
    if (!query || !previewUrl || !numPages) {
      setSearchResults([])
      return
    }
  
    setSearching(true)
    setSearchResults([])
  
    try {
      
      const pdf = await pdfjs.getDocument({ url: previewUrl }).promise
      const results = []
      const maxResults = 200
  
      for (let page = 1; page <= pdf.numPages; page++) {
        const pdfPage = await pdf.getPage(page)
        const textContent = await pdfPage.getTextContent()
  
        const pageText = textContent.items
          .map((item) => item.str || "")
          .join(" ")
          .replace(/\s+/g, " ")
          .toLowerCase()
  
        let startIndex = 0
  
        while (startIndex < pageText.length) {
          const matchIndex = pageText.indexOf(query, startIndex)
  
          if (matchIndex === -1) break
  
          results.push({
            pageNumber: page,
            text: pageText.slice(
              Math.max(0, matchIndex - 50),
              Math.min(pageText.length, matchIndex + query.length + 50)
            ),
          })
  
          if (results.length >= maxResults) break
  
          startIndex = matchIndex + Math.max(query.length, 1)
        }
  
        if (results.length >= maxResults) break
      }
  
      setSearchResults(results)
    } catch (error) {
      setActionMessageType("error")
      setActionMessage("Could not search this PDF. Please try again.")
    } finally {
      setSearching(false)
    }
  }




  const handleSubmitRating = async () => {
  if (selectedRating === 0) {
    setActionMessage("Please select a rating first.")
    return
  }

  setRatingLoading(true)

  try {
    await api.post(`/documents/${id}/rating`, {
      rating: selectedRating
    })

    const response = await api.get(`/documents/${id}/rating`)
    setRatingData(response.data)
    setSelectedRating(response.data.user_rating || 0)
    
    setActionMessageType("success")
    setActionMessage("Rating submitted successfully.")
  } catch (error) {
    setActionMessageType("error")
    setActionMessage("Failed to submit rating. Please try again.")
  } finally {
    setRatingLoading(false)
  }
}


const handleAskAI = async (e) => {
  e.preventDefault()

  if (!aiQuestion.trim() || aiLoading) return

  const question = aiQuestion.trim()

  const updatedMessages = [
    ...aiMessages,
    { role: "user", content: question },
  ]

  setAiMessages(updatedMessages)
  setAiQuestion("")
  setAiLoading(true)
  setAiAnswer("")
  setAiError("")

  try {
    const response = await api.post("/ai/ask-document", {
      document_id: Number(id),
      question,
      history: aiMessages.map(({ role, content }) => ({
        role,
        content,
      })),
      conversation_id: conversationId,
    })

    setConversationId(response.data.conversation_id)
    setAiMessages([
      ...updatedMessages,
      {
        role: "assistant",
        content: response.data.answer,
        sources: response.data.sources || [],
      },
    ])
    try {
      const conversationsResponse = await api.get("/ai/conversations")
      setConversations(conversationsResponse.data || [])
    } catch (refreshError) {
      console.error("Failed to refresh conversation list:", refreshError)
    }
  } catch (error) {
    console.error("Ask the Document failed:", error)

    setAiError(
      error.response?.data?.detail ||
        "Failed to get an answer. Please try again."
    )
  } finally {
    setAiLoading(false)
  }
}

const handleStudyAssistant = async () => {
  if (studyLoading) return

  setStudyLoading(true)
  setStudyAnswer("")
  setStudySources([])
  setStudyError("")

  try {
    const response = await api.post("/ai/study-assistant", {
      document_id: Number(id),
      mode: studyMode,
      topic: studyTopic.trim() || null,
      count: Number(studyCount),
    })

    setStudyAnswer(response.data.answer)
    setStudySources(response.data.sources || [])
  } catch (error) {
    console.error("Study Assistant failed:", error)

    setStudyError(
      error.response?.data?.detail ||
        "Failed to generate study material. Please try again."
    )
  } finally {
    setStudyLoading(false)
  }
}
  
useEffect(() => {
  const fetchComments = async () => {
    try {
      const response = await api.get(`/documents/${id}/comments`)
      setComments(response.data.comments)
    } catch (error) {
      console.error("Failed to fetch comments:", error)
    }
  }

  fetchComments()
}, [id])


useEffect(() => {
  const fetchRating = async () => {
    console.log("Fetching rating for document:", id)
    try {
      const response = await api.get(`/documents/${id}/rating`)

      setRatingData(response.data)
      setSelectedRating(response.data.user_rating || 0)
    } catch (error) {
      console.error("Failed to fetch rating:", error)
    }
  }

  fetchRating()
}, [id])

useEffect(() => {
  setNumPages(0)
  setPageNumber(1)
  setTargetPage("1")
  setPreviewUrl(null)

  const citationPage = location.state?.citationPage
  setPendingCitationPage(
    citationPage ? Number(citationPage) : null
  )
}, [id, location.state])


useEffect(() => {
  const fetchDocument = async () => {
    try {
      const response = await api.get("/documents")
      const foundDocument = response.data.documents.find(
        (item) => item.id === Number(id)
      )

      setDocument(foundDocument || null)
    } catch (error) {
      console.error("Failed to fetch document:", error)
      setDocument(null)
    } finally {
      setLoading(false) 
    }
  }

  fetchDocument()
}, [id])

useEffect(() => {
  if (document) {
    setEditForm({
      title: document.title || "",
      subject: document.subject || "",
      description: document.description || ""
    })
  }
}, [document])

useEffect(() => {
  const fetchCurrentUser = async () => {
    try {
      const response = await api.get("/profile")
      setCurrentUserId(response.data.user.id)
      setCurrentUserRole(response.data.user.role)
    } catch (error) {
      console.error("Failed to fetch current user:", error)
    }
  }

  fetchCurrentUser()
}, [])

useEffect(() => {
  if (!document || document.file_extension?.toLowerCase() !== ".pdf") {
    setPreviewUrl(null)
    return
  }

  let objectUrl = null

  const fetchPreview = async () => {
    try {
      const response = await api.get(
        `/documents/${id}/preview`,
        { responseType: "blob" }
      )

      objectUrl = window.URL.createObjectURL(response.data)
      setPreviewUrl(objectUrl)
    } catch (error) {
      console.error("Failed to load PDF preview:", error)
      setPreviewUrl(null)
    }
  }

  fetchPreview()

  return () => {
    if (objectUrl) {
      window.URL.revokeObjectURL(objectUrl)
    }
  }
}, [document, id])



useEffect(() => {
  const checkSavedStatus = async () => {
    try {
      const response = await api.get("/documents/saved")
      const savedDocuments = response.data.documents || []

      setSaved(
        savedDocuments.some((item) => item.id === Number(id))
      )
    } catch (error) {
      console.error("Failed to check saved status:", error)
    }
  }

  checkSavedStatus()
}, [id])

useEffect(() => {
  if (!actionMessage) return

  const timer = setTimeout(() => {
    setActionMessage("")
  }, 2000)

  return () => clearTimeout(timer)
}, [actionMessage])

useEffect(() => {
  const fetchConversation = async () => {
    try {
      const response = await api.get("/ai/conversations")

      const conversations = response.data || []
      setConversations(conversations)

      const latestConversation = conversations.find(
        (item) => item.document_id === Number(id)
      )

      if (!latestConversation) {
        setConversationId(null)
        setAiMessages([])
        return
      }

      const chatResponse = await api.get(
        `/ai/conversations/${latestConversation.id}`
      )

      setConversationId(chatResponse.data.id)
      setAiMessages(chatResponse.data.messages || [])
    } catch (error) {
      console.error("Failed to restore conversation:", error)
    }
  }

  fetchConversation()
}, [id])

const isOwner = currentUserId === document?.user_id
 if (loading) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

        <h2 className="mt-5 text-lg font-bold text-slate-900">
          Loading Document
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Please wait while we prepare your document...
        </p>
      </div>
    </div>
  )
}

 if (!document) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg shadow-slate-200/40 sm:p-10">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <svg
            className="h-10 w-10"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l6 6v10a2 2 0 01-2 2z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              d="M13 3v6h6"
            />
          </svg>
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
          Document Not Found
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
          The document you're looking for may have been removed or doesn't exist.
          Please check the document link and try again.
        </p>

        <Link
          to="/documents"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-200"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Documents
        </Link>

      </div>
    </div>
  )
}

  const handleEditSubmit = async (e) => {
  e.preventDefault()
  setActionLoading(true)
  setActionError("")
  setActionMessage("")

  try {
    const response = await api.put(`/documents/${id}`, {
      title: editForm.title,
      subject: editForm.subject,
      description: editForm.description
    })

    setDocument(prev => ({
      ...prev,
      ...response.data
    }))

    setIsEditing(false)
    setActionMessage("Document updated successfully.")
  } catch (error) {
    setActionError(
      error.response?.data?.detail || "Could not update document."
    )
  } finally {
    setActionLoading(false)
  }
}

const handleDelete = async () => {
  setActionLoading(true)
  setActionError("")

  try {
    await api.delete(`/documents/${id}`)
    navigate("/documents", {
      state: { successMessage: "Document deleted successfully." }
    })
  } catch (error) {
    setActionError(
      error.response?.data?.detail || "Could not delete document."
    )
    setShowDeleteModal(false)
  } finally {
    setActionLoading(false)
  }
}
  
  const handleDownload = async () => {
    try {
      const response = await api.get(
        `/documents/${id}/download`,
        { responseType: "blob" }
      )
  
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
  
      const link = window.document.createElement("a")
      link.href = url
  
      const contentDisposition = response.headers["content-disposition"]
      const filenameMatch = contentDisposition?.match(/filename="?([^"]+)"?/)
      const filename =
        filenameMatch?.[1] ||
        `${document.title}${document.file_extension || ".pdf"}`
  
      link.download = filename
      window.document.body.appendChild(link)
      link.click()
link.remove()

window.URL.revokeObjectURL(url)

const updatedDocument = await api.get("/documents")
const latestDocument = updatedDocument.data.documents.find(
  (item) => item.id === Number(id)
)

if (latestDocument) {
  setDocument((previousDocument) => ({
    ...previousDocument,
    downloads: latestDocument.downloads
  }))
}

setActionMessageType("success")
setActionMessage("Document downloaded successfully.")
    } catch (error) {
      setActionMessageType("error")
      setActionMessage(error.response?.data?.detail || "Failed to download document.")
    }
  }


  
  const handleAddComment = async () => {
    if (!comment.trim()) return
  
    try {
      const response = await api.post(
        `/documents/${id}/comments`,
        { text: comment.trim() }
      )
  
      setComments((previousComments) => [
        ...previousComments,
        response.data
      ])
      
      setActionMessageType("success")
      setActionMessage("Comment added successfully.")
      setComment("")
    } catch (error) {
      setActionMessageType("error")
      setActionMessage(error.response?.data?.detail || "Failed to add comment.")
    }
  }

  const handleDeleteComment = (commentId) => {
  setSelectedCommentId(commentId)
  setShowDeleteCommentModal(true)
}

const handleOpenReportModal = (targetType, targetId) => {
  setReportTarget({
    target_type: targetType,
    target_id: targetId
  })

  setReportReason("")
  setReportDescription("")
  setShowReportModal(true)
}

const handleSubmitReport = async () => {
  if (!reportTarget || !reportReason) return

  setActionLoading(true)

  try {
    await api.post("/reports", {
      target_type: reportTarget.target_type,
      target_id: reportTarget.target_id,
      reason: reportReason,
      description: reportDescription.trim() || null
    })

    setShowReportModal(false)
    setReportTarget(null)
    setReportReason("")
    setReportDescription("")

    setActionMessageType("success")
    setActionMessage("Report submitted successfully.")
  } catch (error) {
    setActionMessageType("error")
    setActionMessage(
      error.response?.data?.detail || "Failed to submit report."
    )
  } finally {
    setActionLoading(false)
  }
}

const confirmDeleteComment = async () => {
  try {
    await api.delete(
      `/documents/${id}/comments/${selectedCommentId}`
    )

    setComments((previousComments) =>
      previousComments.filter(
        (item) => item.id !== selectedCommentId
      )
    )

    setActionMessageType("success")
    setActionMessage("Comment deleted successfully.")
  } catch (error) {
    setActionMessageType("error")
    setActionMessage(
      error.response?.data?.detail || "Failed to delete comment."
    )
  } finally {
    setShowDeleteCommentModal(false)
    setSelectedCommentId(null)
  }
}

  
const handleSave = async () => {
  try {
    setActionMessageType("success")

    if (saved) {
      await api.delete(`/documents/${id}/save`)
      setSaved(false)
      setActionMessage("Document removed from saved list.")
    } else {
      await api.post(`/documents/${id}/save`)
      setSaved(true)
      setActionMessage("Document saved successfully.")
    }
  } catch (error) {
    setActionMessageType("error")
    setActionMessage(error.response?.data?.detail || "Failed to update saved document.")
  }
}


  return (
    <div className="min-w-0 space-y-4 p-4 sm:p-6 lg:p-8">
      {actionMessage && (
        <div
          className={`fixed right-5 top-5 z-[60] rounded-xl border px-5 py-3 text-sm font-medium shadow-lg ${
            actionMessageType === "success"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {actionMessageType === "success" ? "✓" : "✕"} {actionMessage}
        </div>
      )}

      {/* Back Button */}
     


<button
  type="button"
  onClick={() => navigate("/documents")}
  title="Back to documents"
  aria-label="Back to documents"
  className="group mb-6 flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 text-blue-600 shadow-sm transition-all duration-200 hover:-translate-x-1 hover:border-blue-200 hover:shadow-md active:scale-95"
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




     
{/* Document Details */}
<div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md sm:p-7 lg:p-8">

  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
    Document Details
  </p>

  <h1 className="mt-3 break-words text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
    {document.title}
  </h1>

  <p className="mt-3 inline-flex max-w-full items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-600">
    {document.subject}
  </p>

  {/* Document Actions */}
  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">

    {/* Download */}
    <button
      type="button"
      onClick={handleDownload}
      title="Download document"
      aria-label="Download document"
      className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-200"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <path d="m7 10 5 5 5-5" />
        <path d="M12 15V3" />
      </svg>
    </button>

    {/* Report Document */}
    <button
      type="button"
      onClick={() => handleOpenReportModal("document", document.id)}
      title="Report document"
      aria-label="Report document"
      className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-100 bg-amber-50 text-amber-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200 hover:bg-amber-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-200"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
        <path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
    </button>

    {isOwner && (
      <>
        {/* Edit */}
        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          title="Edit document"
          aria-label="Edit document"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
          </svg>
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          title="Delete document"
          aria-label="Delete document"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-red-200"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="m19 6-1 14H6L5 6" />
            <path d="M10 11v5" />
            <path d="M14 11v5" />
          </svg>
        </button>
      </>
    )}

  </div>
</div>



{/* Edit Document Form */}
{isEditing && isOwner && (
  <form
    onSubmit={handleEditSubmit}
    className="mt-5 space-y-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-white p-5 shadow-sm sm:p-7"
  >
    <div className="flex items-center gap-3 border-b border-indigo-100 pb-4">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </svg>
      </div>
      <div>
        <h3 className="font-bold text-slate-900">Edit Document</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Update your document information
        </p>
      </div>
    </div>

    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        Title
      </label>
      <input
        type="text"
        value={editForm.title}
        onChange={(e) =>
          setEditForm({ ...editForm, title: e.target.value })
        }
        required
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
      />
    </div>

    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        Subject
      </label>
      <input
        type="text"
        value={editForm.subject}
        onChange={(e) =>
          setEditForm({ ...editForm, subject: e.target.value })
        }
        required
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
      />
    </div>

    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        Description
      </label>
      <textarea
        value={editForm.description}
        onChange={(e) =>
          setEditForm({ ...editForm, description: e.target.value })
        }
        rows={4}
        className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
      />
    </div>

    {actionError && (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
        {actionError}
      </div>
    )}

    <div className="flex flex-wrap gap-3 border-t border-indigo-100 pt-4">
      <button
        type="submit"
        disabled={actionLoading}
        className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
      >
        {actionLoading ? "Saving..." : "Save Changes"}
      </button>

      <button
        type="button"
        onClick={() => {
          setIsEditing(false)
          setActionError("")
        }}
        className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
      >
        Cancel
      </button>
    </div>
  </form>
)}

{/* Delete Confirmation Modal */}
{showDeleteModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h3 className="text-lg font-bold text-gray-900">
        Delete Document?
      </h3>

      <p className="mt-3 text-sm leading-6 text-gray-600">
        Are you sure you want to delete "{document.title}"?
        This action cannot be undone.
      </p>

      {actionError && (
        <p className="mt-3 text-sm text-red-600">{actionError}</p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          disabled={actionLoading}
          onClick={() => {
            setShowDeleteModal(false)
            setActionError("")
          }}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={actionLoading}
          onClick={handleDelete}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {actionLoading ? "Deleting..." : "Yes, Delete"}
        </button>
      </div>
    </div>
  </div>
)}

        {/* Information */}
<div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">

  {/* Rating Card */}
  <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">Average Rating</p>
        <p className="mt-2 text-3xl font-bold text-gray-900">
          {Number(ratingData.average_rating || 0).toFixed(1)}
          <span className="ml-1 text-sm font-medium text-gray-400">/ 5</span>
        </p>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-2xl">
        ⭐
      </div>
    </div>

    <div className="mt-3 flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`text-lg ${
            star <= Math.round(ratingData.average_rating || 0)
              ? "text-amber-400"
              : "text-gray-200"
          }`}
        >
          ★
        </span>
      ))}
    </div>

    <div className="mt-5 border-t border-amber-100 pt-4">
      <p className="text-sm font-semibold text-gray-700">Rate this document</p>

      <div className="mt-2 flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setSelectedRating(star)}
            className={`text-2xl transition-transform hover:scale-125 ${
              star <= selectedRating ? "text-amber-400" : "text-gray-300"
            }`}
            aria-label={`Rate ${star} out of 5`}
          >
            ★
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSubmitRating}
        disabled={ratingLoading || selectedRating === 0}
        className="mt-3 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {ratingLoading ? "Submitting..." : "Submit Rating"}
      </button>
    </div>
  </div>

  {/* Downloads Card */}
  <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">Total Downloads</p>
        <p className="mt-2 text-3xl font-bold text-gray-900">
          {document.downloads ?? 0}
        </p>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1M7 10l5 5m0 0l5-5m-5 5V3" />
        </svg>
      </div>
    </div>
    <p className="mt-5 border-t border-blue-100 pt-4 text-sm text-gray-500">
      Total times this document has been downloaded.
    </p>
  </div>

  {/* Uploaded By Card */}
  <div className="rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 via-white to-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">Uploaded By</p>
        <p className="mt-2 text-xl font-bold text-gray-900">
          {document.uploadedBy || "Unknown"}
        </p>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 00-16 0m8-10a4 4 0 100-8 4 4 0 000 8z" />
        </svg>
      </div>
    </div>
    <p className="mt-5 border-t border-purple-100 pt-4 text-sm text-gray-500">
      Document contributor
    </p>
  </div>

  {/* Document ID Card */}
  <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">Document ID</p>
        <p className="mt-2 text-3xl font-bold text-gray-900">
          #{document.id}
        </p>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H5V3h2zm7 0v5h5M8 13h8m-8 4h8" />
        </svg>
      </div>
    </div>
    <p className="mt-5 border-t border-emerald-100 pt-4 text-sm text-gray-500">
      Unique document reference
    </p>
  </div>

</div>

{/* PDF Preview */}
{document.file_extension?.toLowerCase() === ".pdf" && (
  <div className="mt-8 min-w-0">
    <h2 className="mb-4 text-xl font-semibold text-gray-900">
      Advanced PDF Viewer
    </h2>

    {previewUrl ? (
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
       
{/* Viewer Controls */}
<div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white p-4">
  {/* Zoom Controls */}
  <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1">
    <button
      type="button"
      onClick={zoomOut}
      disabled={scale <= 0.6}
      title="Zoom out"
      className="flex h-9 w-9 items-center justify-center rounded-lg text-lg font-semibold text-gray-700 transition hover:bg-indigo-100 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
    >
      −
    </button>

    <span className="min-w-[58px] text-center text-sm font-bold text-gray-800">
      {Math.round(scale * 100)}%
    </span>

    <button
      type="button"
      onClick={zoomIn}
      disabled={scale >= 2.5}
      title="Zoom in"
      className="flex h-9 w-9 items-center justify-center rounded-lg text-lg font-semibold text-gray-700 transition hover:bg-indigo-100 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
    >
      +
    </button>
  </div>

    {/* Page Navigation */}
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={goToPreviousPage}
        disabled={pageNumber <= 1}
        className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        ← Previous
      </button>
  
      
<div className="flex items-center gap-2">
  <span className="whitespace-nowrap rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700">
    {pageNumber} / {numPages || "…"}
  </span>

  <input
    type="number"
    min="1"
    max={numPages || 1}
    value={targetPage}
    onChange={(e) => setTargetPage(e.target.value)}
    className="w-16 rounded-lg border border-gray-300 px-2 py-2 text-center text-sm"
    aria-label="Go to page number"
  />

  <button
    type="button"
    onClick={() => {
      const page = Number(targetPage)

      if (page >= 1 && page <= numPages) {
        scrollToPdfPage(page)
      }
    }}
    disabled={!numPages}
    className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
  >
    Go
  </button>
</div>

  
      <button
        type="button"
        onClick={goToNextPage}
        disabled={pageNumber >= numPages}
        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next →
      </button>
    </div>
  </div>



{/* PDF Text Search */}
<div className="border-b border-gray-200 bg-white p-4">
  <form
    onSubmit={(e) => {
      e.preventDefault()
      handlePdfSearch()
    }}
    className="flex flex-col gap-3 sm:flex-row"
  >
    <input
      type="text"
      value={pdfSearch}
      onChange={(e) => setPdfSearch(e.target.value)}
      placeholder="Search text inside this PDF..."
      className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
    />

    <button
      type="submit"
      disabled={searching || !pdfSearch.trim()}
      className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
    >
      {searching ? "Searching..." : "Search PDF"}
    </button>

    <button
      type="button"
      onClick={() => {
        setPdfSearch("")
        setSearchResults([])
      }}
      className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
    >
      Clear
    </button>
  </form>

  {!searching && pdfSearch.trim() && searchResults.length === 0 && (
    <p className="mt-3 text-sm text-gray-500">
      No results yet. Click Search PDF to find matching text.
    </p>
  )}

  {searchResults.length > 0 && (
    <div className="mt-4 space-y-2">
      <p className="text-sm font-semibold text-gray-700">
        {searchResults.length} match(es) found
      </p>

      <div className="max-h-56 space-y-2 overflow-y-auto">
        {searchResults.map((result, index) => (
          <button
            key={`${result.pageNumber}-${index}`}
            type="button"
            onClick={() => scrollToPdfPage(result.pageNumber)}
            className="block w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50"
          >
            <span className="text-xs font-bold text-indigo-700">
              Page {result.pageNumber}
            </span>
            <span className="mt-1 block text-sm text-gray-700">
              {result.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  )}
</div>

        {/* PDF Page */}
        <div
          ref={pdfViewerRef}
          className="h-[75vh] min-h-[400px] max-h-[800px] overflow-auto overscroll-contain bg-gray-100 p-3 sm:p-5"
        >

          <PdfDocument
            file={previewUrl}
            onLoadSuccess={handlePdfLoadSuccess}
            onLoadError={(error) => {
              console.error("PDF.js failed to load:", error)
            }}
            loading={
              <p className="p-6 text-center text-gray-500">
                Loading PDF...
              </p>
            }
            error={
              <p className="p-6 text-center text-red-600">
                Failed to display this PDF.
              </p>
            }
          >
            
         {Array.from({ length: numPages }, (_, index) => (
           <ScrollablePdfPage
              key={index + 1}
              pageNumber={index + 1}
              scale={scale}
              onPageVisible={handlePageVisible}
              pdfViewerRef={pdfViewerRef}
            />
         ))}

          </PdfDocument>
        </div>
      </div>
    ) : (
      <p className="text-sm text-gray-500">
        Loading PDF preview...
      </p>
    )}
  </div>
)}



{/* Save Document */}
<div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
  <button
    onClick={handleSave}
    className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-4 ${
      saved
        ? "bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700 focus:ring-emerald-100"
        : "border border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus:ring-blue-100"
    }`}
  >
    {saved ? "✓ Saved to Library" : "♡ Save Document"}
  </button>
</div>

{/* Ask the Document */}
<div className="mt-8 overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
  <div className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-blue-50 p-5 sm:p-6">
    <div className="flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-200">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.64 5.64l2.12 2.12m8.48 8.48 2.12 2.12m0-12.72-2.12 2.12m-8.48 8.48-2.12 2.12" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="text-xl font-bold text-slate-900">
          Ask the Document
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          Chat with AI about this PDF. Ask questions and explore your document.
        </p>
      </div>
    </div>

    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-indigo-100 pt-4">
      <div>
        <h3 className="text-sm font-bold text-slate-800">
          Current Conversation
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Switch between your previous chats
        </p>
      </div>

      <button
        type="button"
        onClick={() => {
          setConversationId(null)
          setAiMessages([])
          setAiError("")
          setAiAnswer("")
        }}
        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-100"
      >
        <span className="text-lg leading-none">+</span>
        New Chat
      </button>
    </div>

    {documentConversations.length > 0 && (
      <div className="mt-4 flex flex-wrap gap-2">
        {documentConversations.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={async () => {
              try {
                const response = await api.get(
                  `/ai/conversations/${item.id}`
                )

                setConversationId(response.data.id)
                setAiMessages(response.data.messages || [])
                setAiError("")
              } catch (error) {
                console.error("Failed to switch conversation:", error)
              }
            }}
            className={`max-w-full truncate rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
              conversationId === item.id
                ? "border-indigo-300 bg-indigo-100 text-indigo-700 shadow-sm"
                : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>
    )}
  </div>
  {/* Chat messages */}
  <div className="space-y-4 p-4 sm:p-6">
    {aiMessages.length === 0 && !aiLoading && (
      <div className="rounded-xl border border-dashed border-indigo-200 bg-white p-6 text-center">
        <p className="font-medium text-gray-800">
          Start a conversation
        </p>
        <p className="mt-2 text-sm text-gray-500">
          Ask a question about your notes to get started.
        </p>
      </div>
    )}

   
{aiMessages.map((message, index) => (
  <div
    key={index}
    className={`flex ${
      message.role === "user" ? "justify-end" : "justify-start"
    }`}
  >
    <div
      className={`max-w-[90%] rounded-2xl p-4 sm:max-w-[80%] ${
        message.role === "user"
          ? "rounded-br-md bg-indigo-600 text-white"
          : "rounded-bl-md border border-gray-200 bg-white text-gray-800"
      }`}
    >
      <p className="mb-2 text-xs font-semibold opacity-75">
        {message.role === "user" ? "You" : "AI Tutor"}
      </p>

      <div
        className={`break-words text-sm leading-7 ${
          message.role === "assistant"
            ? "prose prose-sm max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-gray-900 prose-h1:mt-6 prose-h1:mb-4 prose-h1:text-2xl prose-h2:mt-6 prose-h2:mb-3 prose-h2:border-b prose-h2:border-indigo-100 prose-h2:pb-2 prose-h2:text-xl prose-h3:mt-5 prose-h3:mb-3 prose-h3:text-lg prose-p:my-3 prose-p:leading-7 prose-strong:font-semibold prose-strong:text-gray-900 prose-ul:my-3 prose-ul:list-disc prose-ul:pl-6 prose-ol:my-3 prose-ol:list-decimal prose-ol:pl-6 prose-li:my-1 prose-li:pl-1 prose-li:leading-7 prose-hr:my-5 prose-hr:border-gray-200 prose-blockquote:border-l-4 prose-blockquote:border-indigo-300 prose-blockquote:pl-4 prose-blockquote:text-gray-600 prose-table:my-4 prose-table:w-full prose-th:border prose-th:border-gray-200 prose-th:bg-indigo-50 prose-th:p-2 prose-td:border prose-td:border-gray-200 prose-td:p-2 prose-pre:overflow-x-auto prose-pre:rounded-xl prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-code:break-words"
            : "whitespace-pre-wrap"
        }`}
      >
        {message.role === "assistant" ? (
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
          >
            {message.content}
          </ReactMarkdown>
        ) : (
          <p className="whitespace-pre-wrap text-sm leading-7">
            {message.content}
          </p>
        )}
      </div>

      {/* Structured Sources */}
      {message.role === "assistant" && message.sources?.length > 0 && (
        <div className="mt-5 border-t border-gray-200 pt-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-500">
            Sources
          </p>

          <div className="space-y-2">
            {message.sources.map((source, sourceIndex) => (
              <button
                key={`${source.document_id}-${source.page_number}-${sourceIndex}`}
                type="button"
                onClick={() => {
                  const sourceDocumentId = Number(source.document_id)
                  const sourcePage = Number(source.page_number)
                
                  if (sourceDocumentId === Number(id)) {
                    scrollToPdfPage(sourcePage)
                  } else {
                    navigate(`/documents/${sourceDocumentId}`, {
                      state: { citationPage: sourcePage },
                    })
                  }
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-left transition hover:bg-indigo-50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                  <span className="text-xs font-bold">PDF</span>
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-gray-800">
                    {source.document_title}
                  </span>

                  <span className="text-xs text-gray-500">
                    Page {source.page_number}
                  </span>
                </span>

                <span className="text-sm font-medium text-indigo-600">
                  View
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  </div>
))}

    {aiLoading && (
      <div className="flex justify-start">
        <div className="rounded-2xl rounded-bl-md border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-600">
            AI Tutor is thinking...
          </p>
        </div>
      </div>
    )}

    {aiError && (
      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
        {aiError}
      </div>
    )}
  </div>

  {/* Question input */}
  <form
    onSubmit={handleAskAI}
    className="border-t border-indigo-100 bg-white p-4 sm:p-6"
  >
    <label
      htmlFor="ai-question"
      className="mb-2 block text-sm font-semibold text-gray-800"
    >
      Your question
    </label>

    <textarea
      id="ai-question"
      value={aiQuestion}
      onChange={(e) => setAiQuestion(e.target.value)}
      placeholder="Ask a question or follow up on the previous answer..."
      rows={3}
      maxLength={2000}
      className="w-full resize-y rounded-xl border border-gray-300 bg-white p-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      required
    />

    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-gray-500">
        Answers are based on your PDF and relevant explanations.
      </p>

      <button
        type="submit"
        disabled={aiLoading || !aiQuestion.trim()}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {aiLoading ? "Thinking..." : "Send question"}
      </button>
    </div>
  </form>
</div>

{/* AI Study Assistant */}
<div className="mt-8 overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md">
  <div className="border-b border-purple-100 p-4 sm:p-6">
    <h2 className="text-xl font-bold text-gray-900">
      AI Study Assistant
    </h2>
    <p className="mt-2 text-sm text-gray-600">
      Generate summaries, revision notes, quizzes and more from your PDF.
    </p>
  </div>

  <div className="space-y-4 p-4 sm:p-6">
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-800">
        Study Mode
      </label>

      <select
        value={studyMode}
        onChange={(e) => setStudyMode(e.target.value)}
        className="w-full rounded-xl border border-gray-300 bg-white p-3 text-sm"
      >
        <option value="summary">Document Summary</option>
        <option value="notes">Short Notes</option>
        <option value="mcqs">MCQ Generation</option>
        <option value="quiz">Quiz Generation</option>
        <option value="flashcards">Flashcards</option>
        <option value="explain_simply">Explain Simply</option>
        <option value="exam_prep">Exam Preparation</option>
      </select>
    </div>

    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-800">
        Topic (Optional)
      </label>

      <input
        type="text"
        value={studyTopic}
        onChange={(e) => setStudyTopic(e.target.value)}
        placeholder="e.g. Machine Learning, Neural Networks"
        maxLength={500}
        className="w-full rounded-xl border border-gray-300 bg-white p-3 text-sm"
      />
    </div>

    {["mcqs", "quiz", "flashcards"].includes(studyMode) && (
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-800">
          Number of Questions / Cards
        </label>

        <input
          type="number"
          min="1"
          max="20"
          value={studyCount}
          onChange={(e) => setStudyCount(e.target.value)}
          className="w-full rounded-xl border border-gray-300 bg-white p-3 text-sm"
        />
      </div>
    )}

    <button
      type="button"
      onClick={handleStudyAssistant}
      disabled={studyLoading}
      className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 font-semibold text-white shadow-md shadow-blue-200/50 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
    >
      {studyLoading ? "Generating..." : "Generate Study Material"}
    </button>

    {studyError && (
      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
        {studyError}
      </div>
    )}

    {studyAnswer && (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 text-lg font-bold text-gray-900">
          Generated Study Material
        </h3>

        <div className="prose prose-sm max-w-none break-words leading-7 prose-headings:text-gray-900 prose-table:w-full prose-th:border prose-th:p-2 prose-td:border prose-td:p-2">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              input: ({ checked }) => (
                <input
                  type="checkbox"
                  defaultChecked={checked}
                  className="mr-2 h-4 w-4 cursor-pointer accent-indigo-600"
                />
              ),
            }}
          >
            {studyAnswer}
          </ReactMarkdown>
        </div>

        {studySources.length > 0 && (
          <div className="mt-5 border-t border-gray-200 pt-4">
            <h4 className="mb-3 text-sm font-bold text-gray-700">
              Sources
            </h4>

            <div className="flex flex-wrap gap-2">
              {studySources.map((source, index) => (
                <button
                  key={`${source.page_number}-${index}`}
                  type="button"
                  onClick={() => scrollToPdfPage(Number(source.page_number))}
                  className="rounded-lg bg-purple-50 px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-100"
                >
                  Page {source.page_number}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    )}
  </div>
</div>

        {/* Description */}
        <div className="mt-8">

          <h2 className="text-xl font-bold text-gray-900">
            Description
          </h2>

          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-600 sm:text-base">
            {document.description}
          </p>

        </div>

{/* Add Comment Section */}
<div className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

  <div className="mb-4">
    <h2 className="text-lg font-bold text-gray-900">
      Share Your Thoughts
    </h2>
    <p className="mt-1 text-sm text-gray-500">
      Share your feedback or help other students with your experience.
    </p>
  </div>

  <textarea
    value={comment}
    onChange={(e) => setComment(e.target.value)}
    placeholder="Write your comment here..."
    rows="4"
    className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
  />

  <div className="mt-4 flex justify-end">
    <button
      type="button"
      onClick={handleAddComment}
      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
    >
      <icon name="send" size="sm" />
      Add Comment
    </button>
  </div>

</div>

{/* Comments List */}
<div className="mt-10">

  <div className="mb-5 flex items-center justify-between">
    <div>
      <h2 className="text-xl font-bold text-gray-900">
        Comments
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        What other students are saying
      </p>
    </div>

    <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
      {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
    </span>
  </div>

  {comments.length > 0 ? (
    <div className="space-y-4">
      {comments.map((item) => (
        <div
          key={item.id}
          className="relative"
        >
          <Comment
            name={item.name}
            text={item.text}
            canDelete={
              item.user_id === currentUserId ||
              currentUserRole === "admin"
            }
            onDelete={() => handleDeleteComment(item.id)}
          />
      
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() =>
                handleOpenReportModal("comment", item.id)
              }
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-amber-600 transition hover:bg-amber-50 hover:text-amber-700"
            >
              <span aria-hidden="true">⚑</span>
              Report Comment
            </button>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-2xl">
        💬
      </div>

      <h3 className="mt-4 font-semibold text-gray-900">
        No comments yet
      </h3>

      <p className="mt-1 text-sm text-gray-500">
        Be the first to share your thoughts on this document.
      </p>
    </div>
  )}

</div>
{/* Delete Comment Confirmation Modal */}
{showDeleteCommentModal && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">

    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">

      <div className="p-6 text-center">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v5" />
              <path d="M14 11v5" />
            </svg>
          </div>
        </div>

        <h2 className="mt-4 text-xl font-bold text-gray-900">
          Delete Comment?
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Are you sure you want to delete this comment?
          This action cannot be undone.
        </p>

      </div>

      <div className="flex gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">

        <button
          type="button"
          onClick={() => {
            setShowDeleteCommentModal(false)
            setSelectedCommentId(null)
          }}
          className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={confirmDeleteComment}
          className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 hover:shadow-md"
        >
          Delete Comment
        </button>

      </div>

    </div>
  </div>
)}

{/* Report Content Modal */}
{showReportModal && (
  <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">

    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">

      <div className="p-6">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
            <path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
        </div>

        <h2 className="mt-4 text-center text-xl font-bold text-gray-900">
          Report {reportTarget?.target_type === "document" ? "Document" : "Comment"}
        </h2>

        <p className="mt-2 text-center text-sm leading-6 text-gray-500">
          Help us maintain a safe and useful academic community.
          Select a reason for your report.
        </p>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Reason for reporting
          </label>

          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
          >
            <option value="">Select a reason</option>
            <option value="Inappropriate content">Inappropriate content</option>
            <option value="Spam">Spam</option>
            <option value="Copyright violation">Copyright violation</option>
            <option value="Misleading information">Misleading information</option>
            <option value="Offensive language">Offensive language</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="mt-4">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Additional details (Optional)
          </label>

          <textarea
            value={reportDescription}
            onChange={(e) => setReportDescription(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="Provide additional information..."
            className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {reportDescription.length}/1000
          </p>
        </div>

      </div>

      <div className="flex gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">

        <button
          type="button"
          onClick={() => {
            setShowReportModal(false)
            setReportTarget(null)
          }}
          disabled={actionLoading}
          className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSubmitReport}
          disabled={!reportReason || actionLoading}
          className="flex-1 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {actionLoading ? "Submitting..." : "Submit Report"}
        </button>

      </div>

    </div>
  </div>
)}

    </div>
  )
}

export default DocumentDetails