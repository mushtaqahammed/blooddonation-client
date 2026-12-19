import {
  ClipboardList,
  Droplets,
  HandCoins,
  HeartPulse,
  UserRoundCheck,
  Users,
} from "lucide-react"

import {
  BloodGroupBreakdown,
  MonthlyRequestsChart,
  StatusBreakdown,
} from "@/components/dashboard/charts"
import { DashboardAutoRefresh } from "@/components/dashboard/dashboard-auto-refresh"
import { RoleBadge, StatCard } from "@/components/dashboard/ui"
import type { DashboardUser } from "@/lib/auth-server"
import type { OverviewStats } from "@/lib/api-types"
import { formatCurrency } from "@/lib/donation-types"

export function OverviewDashboard({
  user,
  stats,
}: {
  user: DashboardUser
  stats: OverviewStats
}) {
  return (
    <div className="space-y-6">
      <DashboardAutoRefresh />
      <section className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <RoleBadge role={user.role} />
            <span className="text-xs font-medium text-muted-foreground">
              {user.role === "admin" ? "Administrator overview" : "Volunteer overview"}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome, {user.name}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Here is the latest overview of donors, donation requests, and
            funding activity across LifeDrop.
          </p>
        </div>
        <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <HeartPulse className="size-7" aria-hidden="true" />
        </span>
      </section>

      <section
        aria-label="Dashboard statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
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
          hint={`${stats.inProgressRequests} currently in progress`}
          icon={ClipboardList}
          tone="rose"
        />
        <StatCard
          label="Active Volunteers"
          value={stats.totalVolunteers}
          hint={`${stats.completedRequests} completed requests`}
          icon={UserRoundCheck}
          tone="sky"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <MonthlyRequestsChart data={stats.monthlyRequests} />
        </div>
        <StatusBreakdown counts={stats.statusCounts} total={stats.totalRequests} />
        <BloodGroupBreakdown data={stats.bloodGroupCounts} />
      </section>

      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Droplets className="size-4.5 text-red-600 dark:text-red-400" aria-hidden="true" />
              Community pulse
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A quick summary of the most important numbers on LifeDrop.
            </p>
          </div>
        </div>
        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-muted/35 px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Completed
            </dt>
            <dd className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {stats.completedRequests}
            </dd>
          </div>
          <div className="rounded-xl bg-muted/35 px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Canceled
            </dt>
            <dd className="mt-1 text-lg font-bold text-rose-600 dark:text-rose-400">
              {stats.canceledRequests}
            </dd>
          </div>
          <div className="rounded-xl bg-muted/35 px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Administrators
            </dt>
            <dd className="mt-1 text-lg font-bold text-foreground">
              {stats.totalAdmins}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
