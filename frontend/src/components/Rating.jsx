
function Rating({ rating }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200/70 bg-amber-50 px-3 py-1.5">
      <svg
        className="h-4 w-4 fill-amber-400 text-amber-400"
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path d="M10 1.5l2.6 5.3 5.9.9-4.25 4.15 1 5.85L10 14.9l-5.25 2.8 1-5.85L1.5 7.7l5.9-.9L10 1.5z" />
      </svg>

      <span className="text-sm font-bold tabular-nums text-amber-900">
        {Number(rating || 0).toFixed(1)}
      </span>
    </div>
  )
}

export default Rating
