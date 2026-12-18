import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Droplets,
  FilePlus2,
  HeartPulse,
  XCircle,
} from "lucide-react"

import { DonorRecentRequests } from "@/components/dashboard/donor-requests"
import { StatCard } from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import type { DashboardUser } from "@/lib/auth-server"
import type { DonorStats } from "@/lib/api-types"
import { cn } from "@/lib/utils"

export function DonorHome({
  user,
  stats,
}: {
  user: DashboardUser
  stats: DonorStats
}) {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-5 rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
            <Droplets className="size-3.5" aria-hidden="true" />
            Donor Dashboard
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome, {user.name}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Manage your blood donation requests and help connect patients with
            the blood they need.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/dashboard/donor/create-donation-request"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-10 gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700"
              )}
            >
              <FilePlus2 className="size-4" aria-hidden="true" />
              Create Donation Request
            </Link>
            <Link
              href="/dashboard/donor/my-donation-requests"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 gap-2 rounded-xl px-4 font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
              )}
            >
              View all donation requests
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <span className="hidden size-16 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 lg:inline-flex dark:bg-red-950/40 dark:text-red-400">
          <HeartPulse className="size-8" aria-hidden="true" />
        </span>
      </section>

      <section
        aria-label="Your donation request statistics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        <StatCard
          label="My Requests"
          value={stats.total}
          hint="All requests you created"
          icon={ClipboardList}
          tone="red"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          hint="Awaiting review"
          icon={Clock3}
          tone="sky"
        />
        <StatCard
          label="In Progress"
          value={stats.inprogress}
          hint="Awaiting completion"
          icon={Droplets}
          tone="amber"
        />
        <StatCard
          label="Completed"
          value={stats.done}
          hint="Successfully fulfilled"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Canceled"
          value={stats.canceled}
          hint="No longer active"
          icon={XCircle}
          tone="rose"
        />
      </section>

      {stats.recentRequests.length > 0 ? (
        <DonorRecentRequests
          requests={stats.recentRequests}
          requester={{ name: user.name, email: user.email }}
        />
      ) : null}
    </div>
  )
}
