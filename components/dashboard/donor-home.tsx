import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Droplets,
  FilePlus2,
  HeartPulse,
  MapPin,
  XCircle,
} from "lucide-react"

import {
  BloodGroupBadge,
  StatusBadge,
  StatCard,
  UrgencyBadge,
} from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import type { DashboardUser } from "@/lib/auth-server"
import type { DonorStats } from "@/lib/api-types"
import { formatDate } from "@/lib/donation-types"
import { getDistrictName, getUpazilaName } from "@/lib/locations"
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
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="My Requests"
          value={stats.total}
          hint="All requests you created"
          icon={ClipboardList}
          tone="red"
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
        <section className="rounded-2xl border border-border/70 bg-card shadow-sm">
          <div className="flex flex-col gap-3 border-b border-border/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Recent donation requests
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Your three most recently created requests.
              </p>
            </div>
            <Link
              href="/dashboard/donor/my-donation-requests"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
            >
              View all
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="divide-y divide-border/60">
            {stats.recentRequests.map((request) => (
              <li
                key={request.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <BloodGroupBadge group={request.bloodGroup} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {request.recipientName}
                      </p>
                      <UrgencyBadge urgency={request.urgency} />
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {request.hospitalName}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" aria-hidden="true" />
                        {getUpazilaName(request.upazila)},{" "}
                        {getDistrictName(request.district)}
                      </span>
                      <span>Needed {formatDate(request.neededDate)}</span>
                    </p>
                  </div>
                </div>
                <StatusBadge status={request.status} className="w-fit shrink-0" />
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <FilePlus2 className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            No donation requests yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            When you create a blood donation request, it will appear here so you
            can manage it easily.
          </p>
        </section>
      )}
    </div>
  )
}
