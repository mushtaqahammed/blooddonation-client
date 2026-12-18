import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AdminDonationRequestDetailsAliasPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireDashboardAccess("/dashboard/all-blood-donation-request", [
    "admin",
  ])
  const { id } = await params
  redirect(
    `/dashboard/admin/all-blood-donation-requests/${encodeURIComponent(id)}`
  )
}
