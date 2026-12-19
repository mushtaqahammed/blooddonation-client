import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function DashboardProfileAliasPage() {
  const user = await requireDashboardAccess("/dashboard/profile")
  redirect(`/dashboard/${user.role}/profile`)
}
