import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AdminAllDonationRequestsAliasPage() {
  await requireDashboardAccess("/dashboard/all-blood-donation-request", [
    "admin",
  ])
  redirect("/dashboard/admin/all-blood-donation-requests")
}
