import { redirect } from "next/navigation"

import { getDashboardAccess } from "@/lib/auth-server"
import { getDashboardHome } from "@/lib/roles"

export default async function DashboardUnavailablePage() {
  const access = await getDashboardAccess()

  if (access.state === "unauthenticated") {
    redirect(`/sign-in?redirect=${encodeURIComponent("/dashboard")}`)
  }

  if (access.state === "ok") {
    redirect(getDashboardHome(access.user.role))
  }

  // The dashboard layout renders the blocked / unavailable notice for this state.
  return null
}
