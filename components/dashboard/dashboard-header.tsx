"use client"

import { usePathname } from "next/navigation"
import { ChevronRight } from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import { SidebarTrigger } from "@/components/ui/sidebar"
import type { DashboardUser } from "@/lib/auth-server"
import { getDashboardMenu } from "@/lib/dashboard-menu"
import { ROLE_LABELS } from "@/lib/roles"

export function DashboardHeader({ user }: { user: DashboardUser }) {
  const pathname = usePathname()
  const menuItems = getDashboardMenu(user.role)
  const currentItem = menuItems.find(
    (item) =>
      pathname === item.url ||
      (item.url !== `/dashboard/${user.role}` &&
        pathname.startsWith(`${item.url}/`))
  )
  const pageTitle = currentItem?.name ?? "Dashboard"

  return (
    <header className="sticky top-[4.25rem] z-30 flex h-16 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6 md:top-[4.75rem] lg:top-[5.25rem] lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5">
        <SidebarTrigger className="size-9 shrink-0 cursor-pointer rounded-xl border border-border/70 bg-background hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-400" />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[0.7rem] font-medium text-muted-foreground">
            <span className="hidden sm:inline">Dashboard</span>
            <ChevronRight
              className="hidden size-3 sm:block"
              aria-hidden="true"
            />
            <span className="truncate">{pageTitle}</span>
          </div>
          <p className="truncate text-sm font-semibold text-foreground sm:text-base">
            {pageTitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <span className="hidden items-center rounded-full bg-red-50 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-red-700 ring-1 ring-red-200/70 sm:inline-flex dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
          {ROLE_LABELS[user.role]}
        </span>
        <div className="flex items-center gap-2 rounded-full border border-border/70 bg-background p-1 pr-3">
          <UserAvatar user={user} className="size-8 text-[0.65rem]" />
          <span className="hidden max-w-36 truncate text-sm font-semibold text-foreground sm:block">
            {user.name}
          </span>
        </div>
      </div>
    </header>
  )
}
