import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AdminAllUsersAliasPage() {
  await requireDashboardAccess("/dashboard/all-users", ["admin"])
  redirect("/dashboard/admin/all-users")
}
