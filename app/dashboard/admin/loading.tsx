export default function AdminDashboardLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading admin dashboard">
      <div className="h-44 animate-pulse rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-7" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
          />
        ))}
      </div>
    </div>
  )
}
