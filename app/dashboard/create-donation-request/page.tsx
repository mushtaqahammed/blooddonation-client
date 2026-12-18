import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function DonorCreateDonationRequestAliasPage() {
  await requireDashboardAccess("/dashboard/create-donation-request", ["donor"])
  redirect("/dashboard/donor/create-donation-request")
}
