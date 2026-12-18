import Link from "next/link"
import { ShieldAlert, UserX } from "lucide-react"

import { LogoutButton } from "@/components/dashboard/logout-button"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function DashboardAccessNotice({
  reason,
  name,
}: {
  reason: "blocked" | "role-unavailable"
  name: string
}) {
  const isBlocked = reason === "blocked"

  return (
    <div className="mx-auto flex min-h-[calc(100svh-4.25rem)] w-full max-w-xl items-center px-4 py-12 md:min-h-[calc(100svh-4.75rem)] lg:min-h-[calc(100svh-5.25rem)]">
      <section className="w-full rounded-3xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-8">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          {isBlocked ? (
            <UserX className="size-7" aria-hidden="true" />
          ) : (
            <ShieldAlert className="size-7" aria-hidden="true" />
          )}
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
          {isBlocked ? "Account blocked" : "Dashboard role unavailable"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {isBlocked
            ? `Hi ${name}, your account has been blocked by an administrator. Contact an administrator if you believe this is a mistake.`
            : `Hi ${name}, we could not determine a valid role for your account. For your security, the dashboard is unavailable until an administrator assigns a role.`}
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <LogoutButton />
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 rounded-xl px-4"
            )}
          >
            Back to home
          </Link>
        </div>
      </section>
    </div>
  )
}
