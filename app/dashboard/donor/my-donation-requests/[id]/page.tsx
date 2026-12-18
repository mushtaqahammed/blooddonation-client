import { DonationRequestDetails } from "@/components/dashboard/donation-request-details"
import { requireDashboardAccess } from "@/lib/auth-server"
import { getDonationRequestById } from "@/lib/backend-data"
import type { DonationRequest } from "@/lib/donation-types"

export default async function DonationRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireDashboardAccess("/dashboard/donor/my-donation-requests", [
    "donor",
  ])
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
      backHref="/dashboard/donor/my-donation-requests"
      backLabel="Back to My Donation Requests"
      description="View the full details of your donation request."
    />
  )
}
