import { useEffect } from "react"
import { Document as PdfDocument, Page, pdfjs } from "react-pdf"


import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString()

function ScrollablePdfPage({
  pageNumber,
  scale,
}) {


  return (
    <div
      id={`pdf-page-${pageNumber}`}
      className="mb-5 flex w-full items-start justify-center scroll-mt-4"
      style={{
        minHeight: `${792 * scale}px`,
      }}
    >
     <Page
  pageNumber={pageNumber}
  scale={scale}
  renderTextLayer={true}
  renderAnnotationLayer={true}
  className="w-fit shadow-md"
/>
    </div>
  )
}

function PdfViewer({
  previewUrl,
  handlePdfLoadSuccess,
  numPages,
  scale,
  pdfViewerRef,
  handlePageVisible,
}) {

    useEffect(() => {
      const viewer = pdfViewerRef?.current
      if (!viewer) return
    
      const updateCurrentPage = () => {
        const pages = viewer.querySelectorAll('[id^="pdf-page-"]')
        if (!pages.length) return
    
        const viewerRect = viewer.getBoundingClientRect()

        const centerY =
          viewerRect.top + viewer.clientTop + viewer.clientHeight / 2
        
        let currentPage = 1
        let minDistance = Infinity
    
        pages.forEach((page) => {
          const pageNumber = Number(
            page.id.replace("pdf-page-", "")
          )
    
          const pageRect = page.getBoundingClientRect()

          const pageCenter = pageRect.top + pageRect.height / 2
          
          const distance = Math.abs(pageCenter - centerY)
    
          if (distance < minDistance) {
            minDistance = distance
            currentPage = pageNumber
          }
        })
    
        handlePageVisible(currentPage)
      }
    
      const handleScroll = () => {
        updateCurrentPage()
      }
      
      viewer.addEventListener("scroll", handleScroll, {
        passive: true,
      })
      
      updateCurrentPage()
      
      return () => {
        viewer.removeEventListener("scroll", handleScroll)
      }
    }, [pdfViewerRef, handlePageVisible, numPages])

  return (
    <div
      ref={pdfViewerRef}
      className="h-[75vh] min-h-[400px] max-h-[800px] overflow-y-auto overflow-x-hidden overscroll-contain bg-gray-100 p-3 sm:p-5"
      style={{
        scrollbarGutter: "stable",
        WebkitOverflowScrolling: "touch",
      }}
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
            pdfViewerRef={pdfViewerRef}
          />
        ))}
      </PdfDocument>
    </div>
  )
}

export default PdfViewer
