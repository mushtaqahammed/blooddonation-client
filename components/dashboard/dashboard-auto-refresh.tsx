"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

/**
 * Keeps server-rendered dashboard statistics fresh after funding payments are
 * completed in another tab, after checkout redirects, or while the dashboard
 * remains open.
 */
export function DashboardAutoRefresh({
  intervalMs = 10000,
}: {
  intervalMs?: number
}) {
  const router = useRouter()

  React.useEffect(() => {
    let lastRefreshAt = Date.now()

    function refreshWhenVisible() {
      if (document.visibilityState !== "visible") {
        return
      }

      const now = Date.now()

      if (now - lastRefreshAt < 1500) {
        return
      }

      lastRefreshAt = now
      router.refresh()
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        refreshWhenVisible()
      }
    }

    const timer = window.setInterval(refreshWhenVisible, intervalMs)
    window.addEventListener("focus", refreshWhenVisible)
    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      window.clearInterval(timer)
      window.removeEventListener("focus", refreshWhenVisible)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [intervalMs, router])

  return null
}
