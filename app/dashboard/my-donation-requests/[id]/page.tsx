import { redirect } from "next/navigation"

import { requireDashboardAccess } from "@/lib/auth-server"

export default async function DonorDonationRequestDetailsAliasPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireDashboardAccess("/dashboard/my-donation-requests", ["donor"])
  const { id } = await params
  redirect(
    `/dashboard/donor/my-donation-requests/${encodeURIComponent(id)}`
  )
}
