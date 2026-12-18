import { DonationRequestsManager } from "@/components/dashboard/donation-requests-manager"
import { PageHeader } from "@/components/dashboard/ui"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function VolunteerAllDonationRequestsPage() {
  await requireDashboardAccess(
    "/dashboard/volunteer/all-blood-donation-requests",
    ["volunteer"]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Blood Donation Requests"
        description="Browse and filter donation requests, and update their status as progress is made."
      />
      <DonationRequestsManager role="volunteer" />
    </div>
  )
}
