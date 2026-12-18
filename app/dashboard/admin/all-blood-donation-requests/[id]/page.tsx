import { DonationRequestDetails } from "@/components/dashboard/donation-request-details"
import { requireDashboardAccess } from "@/lib/auth-server"
import { getDonationRequestById } from "@/lib/backend-data"
import type { DonationRequest } from "@/lib/donation-types"

export default async function AdminDonationRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireDashboardAccess(
    "/dashboard/admin/all-blood-donation-requests",
    ["admin"]
  )
  const { id } = await params
  let request: DonationRequest | null = null

  try {
    request = await getDonationRequestById(id)
  } catch {
    request = null
  }

  return (
    <DonationRequestDetails
      request={request}
      backHref="/dashboard/admin/all-blood-donation-requests"
      backLabel="Back to All Donation Requests"
      description="View the full details of this donation request."
      notFoundMessage="This donation request does not exist or was removed."
    />
  )
}
