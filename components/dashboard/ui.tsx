import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft, type LucideIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ROLE_LABELS, type UserRole, type UserStatus } from "@/lib/roles"
import {
  DONATION_STATUS_LABELS,
  URGENCY_LABELS,
  type DonationStatus,
  type UrgencyLevel,
} from "@/lib/donation-types"

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

const statTones = {
  red: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400",
  emerald:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
  sky: "bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400",
  slate: "bg-muted text-muted-foreground",
} as const

export type StatTone = keyof typeof statTones

export function BackToHomeButton({ className }: { className?: string }) {
  return (
    <div className={cn("flex", className)}>
      <Link
        href="/"
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "h-10 w-full gap-2 rounded-xl px-4 font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 sm:w-auto dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
        )}
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Home
      </Link>
    </div>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "red",
}: {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  tone?: StatTone
}) {
  return (
    <article className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {value}
          </p>
          {hint ? (
            <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-xl",
            statTones[tone]
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </article>
  )
}

const statusStyles: Record<DonationStatus, string> = {
  pending:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300",
  inprogress:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  done: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  canceled:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300",
}

export function StatusBadge({
  status,
  className,
}: {
  status: DonationStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        statusStyles[status],
        className
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-current"
      />
      {DONATION_STATUS_LABELS[status]}
    </span>
  )
}

const urgencyStyles: Record<UrgencyLevel, string> = {
  normal:
    "border-border bg-muted/60 text-muted-foreground dark:bg-muted/40",
  urgent:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  critical:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300",
}

export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[0.7rem] font-semibold",
        urgencyStyles[urgency]
      )}
    >
      {URGENCY_LABELS[urgency]}
    </span>
  )
}

export function RoleBadge({
  role,
  className,
}: {
  role: UserRole
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60",
        className
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  )
}

export function AccountStatusBadge({ status }: { status: UserStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        status === "active"
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
          : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status === "active" ? "Active" : "Blocked"}
    </span>
  )
}

export function BloodGroupBadge({
  group,
  className,
}: {
  group: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-11 items-center justify-center rounded-xl bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm shadow-red-600/20",
        className
      )}
    >
      {group}
    </span>
  )
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
    >
      <span>{message}</span>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white/70 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200 dark:hover:bg-red-950/70"
        >
          Try again
        </button>
      ) : null}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

export function LoadingTable({ rows = 5 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading data"
      className="overflow-hidden rounded-2xl border border-border/70 bg-card"
    >
      <div className="h-11 animate-pulse border-b border-border/70 bg-muted/50" />
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-border/60 px-4 py-4 last:border-b-0"
        >
          <span className="size-9 animate-pulse rounded-full bg-muted" />
          <span className="h-3.5 flex-1 animate-pulse rounded-full bg-muted" />
          <span className="hidden h-3.5 w-28 animate-pulse rounded-full bg-muted sm:block" />
          <span className="hidden h-6 w-20 animate-pulse rounded-full bg-muted md:block" />
        </div>
      ))}
    </div>
  )
}

export const inputClassName =
  "h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-red-400 focus-visible:ring-3 focus-visible:ring-red-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/30"

export const selectClassName = cn(inputClassName, "cursor-pointer pr-8")

export const textareaClassName =
  "min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-red-400 focus-visible:ring-3 focus-visible:ring-red-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/30"
