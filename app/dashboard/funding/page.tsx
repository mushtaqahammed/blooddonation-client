import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function DashboardFundingAliasPage() {
  const user = await requireDashboardAccess("/dashboard/funding", [
    "admin",
    "volunteer",
  ])
  redirect(`/dashboard/${user.role}/funding`)
}
