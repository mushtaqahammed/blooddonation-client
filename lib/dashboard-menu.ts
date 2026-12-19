import {
  ClipboardList,
  CreditCard,
  Droplets,
  FilePlus2,
  HandCoins,
  LayoutDashboard,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react"

import type { UserRole } from "@/lib/roles"

export type DashboardMenuItem = {
  name: string
  url: string
  icon: LucideIcon
}

export const menuItemsByRole: Record<
  UserRole,
  readonly DashboardMenuItem[]
> = {
  admin: [
    {
      name: "Dashboard Home",
      url: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Profile",
      url: "/dashboard/admin/profile",
      icon: UserRound,
    },
    {
      name: "All Users",
      url: "/dashboard/admin/all-users",
      icon: Users,
    },
    {
      name: "All Blood Donation Requests",
      url: "/dashboard/admin/all-blood-donation-requests",
      icon: Droplets,
    },
    {
      name: "Funding",
      url: "/dashboard/admin/funding",
      icon: HandCoins,
    },
    {
      name: "Payments",
      url: "/payment",
      icon: CreditCard,
    },
  ],
  donor: [
    {
      name: "Dashboard Home",
      url: "/dashboard/donor",
      icon: LayoutDashboard,
    },
    {
      name: "Profile",
      url: "/dashboard/donor/profile",
      icon: UserRound,
    },
    {
      name: "My Donation Requests",
      url: "/dashboard/donor/my-donation-requests",
      icon: ClipboardList,
    },
    {
      name: "Create Donation Request",
      url: "/dashboard/donor/create-donation-request",
      icon: FilePlus2,
    },
    {
      name: "Payments",
      url: "/payment",
      icon: CreditCard,
    },
  ],
  volunteer: [
    {
      name: "Dashboard Home",
      url: "/dashboard/volunteer",
      icon: LayoutDashboard,
    },
    {
      name: "Profile",
      url: "/dashboard/volunteer/profile",
      icon: UserRound,
    },
    {
      name: "All Blood Donation Requests",
      url: "/dashboard/volunteer/all-blood-donation-requests",
      icon: Droplets,
    },
    {
      name: "Funding",
      url: "/dashboard/volunteer/funding",
      icon: HandCoins,
    },
    {
      name: "Payments",
      url: "/payment",
      icon: CreditCard,
    },
  ],
}

export function getDashboardMenu(role: UserRole) {
  return menuItemsByRole[role]
}

export function isMenuItemActive(
  pathname: string,
  role: UserRole,
  url: string
) {
  if (url === `/dashboard/${role}`) {
    return pathname === url
  }

  return pathname === url || pathname.startsWith(`${url}/`)
}

export function getRoleFromDashboardPath(pathname: string) {
  const match = /^\/dashboard\/(admin|donor|volunteer)(?:\/|$)/.exec(pathname)
  return match ? (match[1] as UserRole) : null
}
