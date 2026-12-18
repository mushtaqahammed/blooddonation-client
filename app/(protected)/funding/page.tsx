import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function FundingRedirectPage() {
  const user = await requireDashboardAccess("/funding", ["admin", "volunteer"])
  redirect(`/dashboard/${user.role}/funding`)
}
