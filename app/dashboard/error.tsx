"use client"

import Link from "next/link"
import { AlertTriangle, RefreshCw } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function DashboardError({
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
          Unable to load this dashboard page
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Something went wrong while fetching your dashboard data. Please try
          again.
        </p>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <Button
            type="button"
            onClick={reset}
            className="h-10 cursor-pointer gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 rounded-xl px-4 font-semibold"
            )}
          >
            Back to dashboard
          </Link>
        </div>
      </section>
    </div>
  )
}
