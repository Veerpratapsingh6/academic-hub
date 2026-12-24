
function Comment({ name, text, canDelete = false, onDelete }) {
  const initial = name?.trim()?.charAt(0)?.toUpperCase() || "S"

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-blue-200 hover:shadow-md">

      {/* User Information */}
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-base font-bold text-white shadow-md shadow-blue-100">
          {initial}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-slate-900">
            {name || "Anonymous"}
          </h3>

          <div className="mt-1 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <p className="text-xs font-medium text-slate-500">
              Student
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-blue-50 p-2 text-blue-500 transition group-hover:bg-blue-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            className="h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7.5 8.25h9m-9 3h6m-9 8.25 2.25-3H18a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 18 3H6a2.25 2.25 0 0 0-2.25 2.25v9A2.25 2.25 0 0 0 6 16.5h.75z"
            />
          </svg>
        </div>
      </div>

      {/* Comment Text */}
      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
          {text}
        </p>
      </div>
      {canDelete && (
        <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onDelete}
            className="group/delete inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-600 hover:text-white hover:shadow-md hover:shadow-red-100 focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v5" />
              <path d="M14 11v5" />
            </svg>
            Delete Comment
          </button>
        </div>
      )}

    </div>
  )
}

export default Comment
