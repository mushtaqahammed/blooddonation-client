import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AdminAllDonationRequestsAliasPage() {
  const user = await requireDashboardAccess(
    "/dashboard/all-blood-donation-request",
    ["admin", "volunteer"]
  )
  redirect(
    user.role === "admin"
      ? "/dashboard/admin/all-blood-donation-requests"
      : "/dashboard/volunteer/all-blood-donation-requests"
  )
}
