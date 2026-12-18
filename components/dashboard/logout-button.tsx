"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

import { signOut } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export function LogoutButton({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleLogout() {
    if (isSigningOut) {
      return
    }

    setError(null)
    setIsSigningOut(true)

    try {
      const { error: signOutError } = await signOut()

      if (signOutError) {
        setError("Unable to log out. Please try again.")
        return
      }

      router.push("/")
      router.refresh()
    } catch {
      setError("Unable to log out. Please try again.")
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isSigningOut}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-white/70 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50",
          compact ? "w-full" : "w-fit"
        )}
      >
        <LogOut className="size-4" aria-hidden="true" />
        {isSigningOut ? "Logging out..." : "Logout"}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  )
}
