import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function ProfileRedirectPage() {
  const user = await requireDashboardAccess("/profile")
  redirect(`/dashboard/${user.role}/profile`)
}
