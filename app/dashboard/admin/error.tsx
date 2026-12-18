"use client"

import { AlertTriangle, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function AdminDashboardError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <AlertTriangle className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Unable to load admin statistics
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Something went wrong while fetching the dashboard data. Please try
          again.
        </p>
        <Button
          type="button"
          onClick={reset}
          className="mt-5 h-10 gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </section>
    </div>
  )
}
