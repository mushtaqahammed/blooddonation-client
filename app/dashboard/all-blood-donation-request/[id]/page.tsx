import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AdminDonationRequestDetailsAliasPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireDashboardAccess(
    "/dashboard/all-blood-donation-request",
    ["admin", "volunteer"]
  )

  if (user.role !== "admin") {
    redirect("/dashboard/volunteer/all-blood-donation-requests")
  }

  const { id } = await params
  redirect(
    `/dashboard/admin/all-blood-donation-requests/${encodeURIComponent(id)}`
  )
}
