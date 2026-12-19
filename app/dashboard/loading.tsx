export default function DashboardLoading() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Loading dashboard"
    >
      <div className="h-40 animate-pulse rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-7" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-border/70 bg-card p-5 shadow-sm" />
    </div>
  )
}
