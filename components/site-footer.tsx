"use client"

import { usePathname } from "next/navigation"

import { Footer } from "@/components/footer"

export function SiteFooter() {
  const pathname = usePathname()
  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/")

  // Dashboard pages use their own sidebar shell instead of the site footer.
  if (isDashboardRoute) {
    return null
  }

  return <Footer />
}
