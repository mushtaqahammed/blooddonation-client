import { HeartHandshake } from "lucide-react"

import { getDisplayName } from "@/components/user-avatar"
import { requireSession } from "@/lib/auth-server"

export default async function FundingPage() {
  const session = await requireSession("/funding")
  const displayName = getDisplayName(session.user)

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Funding
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Welcome, {displayName}. This area is available to signed-in LifeDrop
          members.
        </p>
      </div>

      <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
        <span className="mb-4 inline-flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
          <HeartHandshake className="size-5" aria-hidden="true" />
        </span>
        <h2 className="text-lg font-semibold text-foreground">
          Support community donations
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Funding tools help keep donation requests active and connect donors
          with people who need support.
        </p>
      </section>
    </div>
  )
}
