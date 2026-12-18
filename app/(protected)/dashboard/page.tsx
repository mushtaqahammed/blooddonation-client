import Link from "next/link"
import { ArrowRight, Droplets, UserRound } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { UserAvatar, getDisplayName } from "@/components/user-avatar"
import { requireSession } from "@/lib/auth-server"
import { cn } from "@/lib/utils"

export default async function DashboardPage() {
  const session = await requireSession("/dashboard")
  const user = session.user
  const displayName = getDisplayName(user)
  const role = typeof user.role === "string" ? user.role : "donor"

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar user={user} className="size-14 text-base" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                {role}
              </p>
              <h1 className="mt-1 truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Welcome, {displayName}
              </h1>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
          <Link
            href="/profile"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 gap-2 rounded-full px-4 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
            )}
          >
            <UserRound className="size-4" aria-hidden="true" />
            View profile
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <span className="mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <Droplets className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-foreground">
            Donation requests
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Find people in your community who need blood donations.
          </p>
          <Link
            href="/donation-requests"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            Browse requests
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </article>

        <article className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <span className="mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <UserRound className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-foreground">
            Your account
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Review the profile details connected to your LifeDrop account.
          </p>
          <Link
            href="/profile"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            Open profile
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </article>
      </section>
    </div>
  )
}
