"use client"

import * as React from "react"
import { CheckCircle2, X, XCircle } from "lucide-react"

import { cn } from "@/lib/utils"

export type FeedbackMessage = {
  tone: "success" | "error"
  message: string
}

export function FeedbackToast({
  feedback,
  onDismiss,
}: {
  feedback: FeedbackMessage | null
  onDismiss: () => void
}) {
  React.useEffect(() => {
    if (!feedback) {
      return
    }

    const timer = window.setTimeout(onDismiss, 4500)
    return () => window.clearTimeout(timer)
  }, [feedback, onDismiss])

  if (!feedback) {
    return null
  }

  const isSuccess = feedback.tone === "success"

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={cn(
        "fixed right-4 bottom-4 z-[130] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-2xl border p-3.5 text-sm shadow-lg backdrop-blur-sm sm:right-6 sm:bottom-6",
        isSuccess
          ? "border-emerald-200 bg-emerald-50/95 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/90 dark:text-emerald-200"
          : "border-rose-200 bg-rose-50/95 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/90 dark:text-rose-200"
      )}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : (
        <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      )}
      <p className="min-w-0 flex-1 leading-relaxed">{feedback.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current dark:hover:bg-white/10"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
