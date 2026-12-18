import { BarChart3, Droplets, PieChart } from "lucide-react"

import {
  DONATION_STATUS_LABELS,
  DONATION_STATUSES,
  type DonationStatus,
} from "@/lib/donation-types"
import { cn } from "@/lib/utils"

export function MonthlyRequestsChart({
  data,
}: {
  data: { label: string; count: number }[]
}) {
  const max = Math.max(...data.map((item) => item.count), 0)

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Donation requests trend
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Requests created over the last six months.
          </p>
        </div>
        <span className="inline-flex size-9 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <BarChart3 className="size-4.5" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-6 flex h-56 items-end gap-2 sm:gap-4">
        {data.map((item) => {
          const heightPercent =
            max > 0 ? Math.max((item.count / max) * 100, item.count ? 8 : 2) : 2

          return (
            <div
              key={item.label}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="text-xs font-semibold tabular-nums text-foreground">
                {item.count}
              </span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={cn(
                    "w-full max-w-14 rounded-t-lg transition-all duration-500",
                    item.count > 0
                      ? "bg-gradient-to-t from-red-600 to-rose-400"
                      : "bg-muted"
                  )}
                  title={`${item.label}: ${item.count} requests`}
                />
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

const statusBarStyles: Record<DonationStatus, string> = {
  pending: "bg-sky-500",
  inprogress: "bg-amber-500",
  done: "bg-emerald-500",
  canceled: "bg-rose-400",
}

export function StatusBreakdown({
  counts,
  total,
}: {
  counts: Record<DonationStatus, number>
  total: number
}) {
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Request status
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Current progress across all requests.
          </p>
        </div>
        <span className="inline-flex size-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
          <PieChart className="size-4.5" aria-hidden="true" />
        </span>
      </div>

      <ul className="mt-5 space-y-4">
        {DONATION_STATUSES.map((status) => {
          const count = counts[status]
          const percent = total > 0 ? Math.round((count / total) * 100) : 0

          return (
            <li key={status}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-foreground">
                  {DONATION_STATUS_LABELS[status]}
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {count} ({percent}%)
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    statusBarStyles[status]
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-5 rounded-xl bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground">
        Total requests:{" "}
        <span className="font-semibold text-foreground">{total}</span>
      </p>
    </section>
  )
}

export function BloodGroupBreakdown({
  data,
}: {
  data: { bloodGroup: string; count: number }[]
}) {
  const max = Math.max(...data.map((item) => item.count), 0)

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Donor blood groups
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Active donor distribution by blood group.
          </p>
        </div>
        <span className="inline-flex size-9 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <Droplets className="size-4.5" aria-hidden="true" />
        </span>
      </div>

      {data.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
          No donor blood group data yet.
        </p>
      ) : (
        <ul className="mt-5 space-y-3.5">
          {data.map((item) => {
            const percent =
              max > 0 ? Math.round((item.count / max) * 100) : 0

            return (
              <li key={item.bloodGroup} className="flex items-center gap-3">
                <span className="inline-flex w-11 shrink-0 items-center justify-center rounded-lg bg-red-600 px-2 py-1 text-xs font-bold text-white">
                  {item.bloodGroup}
                </span>
                <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-red-500 transition-all duration-500"
                    style={{ width: `${Math.max(percent, 4)}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right text-xs font-semibold tabular-nums text-foreground">
                  {item.count}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
