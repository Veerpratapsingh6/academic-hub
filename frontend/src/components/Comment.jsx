
function Comment({ name, text }) {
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

    </div>
  )
}

export default Comment
