
import { Link } from "react-router-dom"
import Rating from "./Rating"

function DocumentCard({ document }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl">

      {/* Top Accent */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-70 transition-opacity group-hover:opacity-100" />

      {/* Document Title */}
      <div className="pt-1">
        <h2 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold leading-7 text-gray-900 transition-colors group-hover:text-blue-700">
          {document.title}
        </h2>

        <p className="mt-2 truncate text-sm font-medium text-gray-500">
          {document.subject}
        </p>
      </div>

      {/* Information Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3">

        <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Rating
          </p>
          <div className="mt-2">
            <Rating rating={document.rating} />
          </div>
        </div>

        <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Downloads
          </p>
          <p className="mt-2 text-xl font-bold tabular-nums text-gray-900">
            {document.downloads}
          </p>
        </div>

      </div>

      {/* View Details */}
      <div className="mt-5">
        <Link
          to={`/documents/${document.id}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          View Details
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>

    </div>
  )
}

export default DocumentCard
