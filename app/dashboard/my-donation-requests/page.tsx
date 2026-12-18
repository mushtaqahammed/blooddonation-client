import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function DonorMyDonationRequestsAliasPage() {
  await requireDashboardAccess("/dashboard/my-donation-requests", ["donor"])
  redirect("/dashboard/donor/my-donation-requests")
}
