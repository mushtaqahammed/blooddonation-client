import type { ReactNode } from "react"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { BackToHomeButton } from "@/components/dashboard/ui"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardSidebar } from "@/components/dashboardSidebar"
import type { DashboardUser } from "@/lib/auth-server"

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser
  children: ReactNode
}) {
  return (
    <SidebarProvider className="min-h-svh">
      <DashboardSidebar user={user} />
      <SidebarInset className="min-w-0 bg-transparent">
        <DashboardHeader user={user} />
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <BackToHomeButton className="mb-5 justify-end" />
          <div className="flex-1">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
