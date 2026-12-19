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

type DashboardMenuItem = {
  name: string
  url: string
  icon: LucideIcon
}

const menuItemsByRole: Record<UserRole, readonly DashboardMenuItem[]> = {
  admin: [
    {
      name: "Dashboard Home",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Profile",
      url: "/dashboard/profile",
      icon: UserRound,
    },
    {
      name: "All Users",
      url: "/dashboard/all-users",
      icon: Users,
    },
    {
      name: "All Blood Donation Requests",
      url: "/dashboard/all-blood-donation-request",
      icon: Droplets,
    },
    {
      name: "Funding",
      url: "/dashboard/funding",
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
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Profile",
      url: "/dashboard/profile",
      icon: UserRound,
    },
    {
      name: "My Donation Requests",
      url: "/dashboard/my-donation-requests",
      icon: ClipboardList,
    },
    {
      name: "Create Donation Request",
      url: "/dashboard/create-donation-request",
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
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Profile",
      url: "/dashboard/profile",
      icon: UserRound,
    },
    {
      name: "All Blood Donation Requests",
      url: "/dashboard/all-blood-donation-request",
      icon: Droplets,
    },
    {
      name: "Funding",
      url: "/dashboard/funding",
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

function getMenuMatchPaths(role: UserRole, url: string) {
  if (url === "/dashboard/profile") {
    return [`/dashboard/${role}/profile`]
  }

  if (url === "/dashboard/funding") {
    return [`/dashboard/${role}/funding`]
  }

  if (url === "/dashboard/all-users") {
    return ["/dashboard/admin/all-users"]
  }

  if (url === "/dashboard/all-blood-donation-request") {
    return [
      role === "admin"
        ? "/dashboard/admin/all-blood-donation-requests"
        : "/dashboard/volunteer/all-blood-donation-requests",
    ]
  }

  if (url === "/dashboard/my-donation-requests") {
    return ["/dashboard/donor/my-donation-requests"]
  }

  if (url === "/dashboard/create-donation-request") {
    return ["/dashboard/donor/create-donation-request"]
  }

  return []
}

export function isMenuItemActive(
  pathname: string,
  role: UserRole,
  url: string
) {
  if (url === "/dashboard") {
    return pathname === "/dashboard" || pathname === `/dashboard/${role}`
  }

  return [url, ...getMenuMatchPaths(role, url)].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
}
