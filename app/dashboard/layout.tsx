import { redirect } from "next/navigation"

import { DashboardAccessNotice } from "@/components/dashboard/access-notice"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getDashboardAccess } from "@/lib/auth-server"

const DashboardLayout = async ({
  children,
}: {
  children: React.ReactNode
}) => {
  const access = await getDashboardAccess()

  if (access.state === "unauthenticated") {
    redirect(`/sign-in?redirect=${encodeURIComponent("/dashboard")}`)
  }

  if (access.state === "blocked") {
    return <DashboardAccessNotice reason="blocked" name={access.user.name} />
  }

  if (access.state === "role-unavailable") {
    return (
      <DashboardAccessNotice
        reason="role-unavailable"
        name={access.user.name}
      />
    )
  }

  return <DashboardShell user={access.user}>{children}</DashboardShell>
}

export default DashboardLayout
