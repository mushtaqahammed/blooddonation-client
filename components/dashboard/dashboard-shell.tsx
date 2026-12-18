import type { ReactNode } from "react"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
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
    <SidebarProvider className="dashboard-sidebar-shell min-h-[calc(100svh-4.25rem)] md:min-h-[calc(100svh-4.75rem)] lg:min-h-[calc(100svh-5.25rem)]">
      <DashboardSidebar user={user} />
      <SidebarInset className="min-w-0 bg-transparent">
        <DashboardHeader user={user} />
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
