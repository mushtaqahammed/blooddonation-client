import { redirect } from "next/navigation"

import { getDashboardAccess } from "@/lib/auth-server"
import { getDashboardHome } from "@/lib/roles"

export default async function DashboardIndexPage() {
  const access = await getDashboardAccess()

  if (access.state === "unauthenticated") {
    redirect(`/sign-in?redirect=${encodeURIComponent("/dashboard")}`)
  }

  if (access.state !== "ok") {
    redirect("/dashboard/unavailable")
  }

  redirect(getDashboardHome(access.user.role))
}
