import { Mail, ShieldCheck, UserRound } from "lucide-react"

import { UserAvatar, getDisplayName } from "@/components/user-avatar"
import { requireSession } from "@/lib/auth-server"

export default async function ProfilePage() {
  const session = await requireSession("/profile")
  const user = session.user
  const displayName = getDisplayName(user)
  const role = typeof user.role === "string" ? user.role : "donor"

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Profile
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your account information is managed securely by LifeDrop.
        </p>
      </div>

      <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <UserAvatar user={user} className="size-20 text-xl" />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold tracking-tight text-foreground">
              {displayName}
            </h2>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>

        <dl className="mt-8 grid gap-4 border-t border-border/70 pt-6 sm:grid-cols-3">
          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <UserRound className="size-3.5" aria-hidden="true" />
              Name
            </dt>
            <dd className="mt-2 truncate text-sm font-medium text-foreground">
              {displayName}
            </dd>
          </div>

          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Mail className="size-3.5" aria-hidden="true" />
              Email
            </dt>
            <dd className="mt-2 truncate text-sm font-medium text-foreground">
              {user.email}
            </dd>
          </div>

          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Role
            </dt>
            <dd className="mt-2 text-sm font-medium capitalize text-foreground">
              {role}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
