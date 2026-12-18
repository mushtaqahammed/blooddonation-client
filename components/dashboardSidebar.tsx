"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Droplet, LogOut } from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import type { DashboardUser } from "@/lib/auth-server"
import {
  getDashboardMenu,
  isMenuItemActive,
} from "@/lib/dashboard-menu"
import { signOut } from "@/lib/auth-client"
import { ROLE_LABELS } from "@/lib/roles"

export function DashboardSidebar({ user }: { user: DashboardUser }) {
  const pathname = usePathname()
  const router = useRouter()
  const { setOpenMobile } = useSidebar()
  const [isSigningOut, setIsSigningOut] = React.useState(false)
  const [logoutError, setLogoutError] = React.useState<string | null>(null)
  const menuItems = getDashboardMenu(user.role)

  async function handleLogout() {
    if (isSigningOut) {
      return
    }

    setLogoutError(null)
    setIsSigningOut(true)

    try {
      const { error } = await signOut()

      if (error) {
        setLogoutError("Unable to log out. Please try again.")
        return
      }

      setOpenMobile(false)
      router.push("/")
      router.refresh()
    } catch {
      setLogoutError("Unable to log out. Please try again.")
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-3">
        <Link
          href={`/dashboard/${user.role}`}
          className="flex items-center gap-2.5 rounded-xl px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-700 text-white shadow-sm shadow-red-600/25">
            <Droplet className="size-4.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              LifeDrop
            </span>
            <span className="block truncate text-sm font-bold text-sidebar-foreground">
              {ROLE_LABELS[user.role]} Dashboard
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[0.65rem] font-semibold uppercase tracking-[0.16em]">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {menuItems.map((item) => {
                const Icon = item.icon
                const active = isMenuItemActive(pathname, user.role, item.url)

                return (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      render={
                        <Link
                          href={item.url}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                      tooltip={item.name}
                      isActive={active}
                      size="lg"
                      className="cursor-pointer rounded-xl px-2.5 text-sidebar-foreground/80 hover:bg-red-50 hover:text-red-700 data-active:bg-red-50 data-active:font-semibold data-active:text-red-700 dark:hover:bg-red-950/30 dark:hover:text-red-300 dark:data-active:bg-red-950/40 dark:data-active:text-red-300"
                    >
                      <Icon aria-hidden="true" />
                      <span>{item.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border px-3 py-3">
        <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
          <UserAvatar user={user} className="size-9 text-xs" />
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">
              {user.name}
            </p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </div>
            <span className="mt-1.5 inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-red-700 ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              disabled={isSigningOut}
              tooltip={isSigningOut ? "Logging out..." : "Logout"}
              size="lg"
              className="cursor-pointer rounded-xl px-2.5 font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/30 dark:hover:text-red-300"
            >
              <LogOut aria-hidden="true" />
              <span>{isSigningOut ? "Logging out..." : "Logout"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {logoutError ? (
          <p
            role="alert"
            className="px-2 text-xs text-red-600 group-data-[collapsible=icon]:hidden dark:text-red-400"
          >
            {logoutError}
          </p>
        ) : null}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
