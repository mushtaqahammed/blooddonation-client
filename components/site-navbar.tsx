"use client"

import { usePathname } from "next/navigation"

import { Navbar } from "@/components/navbar"
import type { SessionUser } from "@/lib/api-types"

export function SiteNavbar({
  initialSession,
}: {
  initialSession: { user: SessionUser } | null
}) {
  const pathname = usePathname()
  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/")

  // Dashboard pages use their own sidebar shell instead of the site navbar.
  if (isDashboardRoute) {
    return null
  }

  return <Navbar initialSession={initialSession} />
}
