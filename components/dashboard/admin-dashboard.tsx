import {
  ClipboardList,
  HandCoins,
  HeartPulse,
  Users,
} from "lucide-react"

import { DashboardAutoRefresh } from "@/components/dashboard/dashboard-auto-refresh"
import { EmptyState, RoleBadge, StatCard } from "@/components/dashboard/ui"
import type { DashboardUser } from "@/lib/auth-server"
import type { AdminStats } from "@/lib/api-types"
import { formatCurrency } from "@/lib/donation-types"

export function AdminDashboard({
  user,
  stats,
}: {
  user: DashboardUser
  stats: AdminStats
}) {
  const hasData =
    stats.totalUsers > 0 ||
    stats.totalFunding > 0 ||
    stats.totalRequests > 0

  return (
    <div className="space-y-6">
      <DashboardAutoRefresh />
      <section className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <RoleBadge role={user.role} />
            <span className="text-xs font-medium text-muted-foreground">
              Administrator overview
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome, {user.name}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Here is the latest overview of donors, funding, and blood donation
            requests across LifeDrop.
          </p>
        </div>
        <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <HeartPulse className="size-7" aria-hidden="true" />
        </span>
      </section>

      <section
        aria-label="Admin dashboard statistics"
        className="grid gap-4 md:grid-cols-3"
      >
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          hint={`${stats.totalDonors} active ${
            stats.totalDonors === 1 ? "donor" : "donors"
          }`}
          icon={Users}
          tone="red"
        />
        <StatCard
          label="Total Funding"
          value={formatCurrency(stats.totalFunding)}
          hint={`${stats.totalFundingRecords} funding ${
            stats.totalFundingRecords === 1 ? "record" : "records"
          }`}
          icon={HandCoins}
          tone="emerald"
        />
        <StatCard
          label="Total Blood Donation Requests"
          value={stats.totalRequests}
          hint="All donation requests created"
          icon={ClipboardList}
          tone="rose"
        />
      </section>

      {!hasData ? (
        <EmptyState
          icon={ClipboardList}
          title="No statistics yet"
          description="There are no donor accounts, funding records, or blood donation requests to summarize yet."
        />
      ) : null}
    </div>
  )
}
