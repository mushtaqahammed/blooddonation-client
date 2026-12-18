import { DonationRequestsManager } from "@/components/dashboard/donation-requests-manager"
import { PageHeader } from "@/components/dashboard/ui"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AdminAllDonationRequestsPage() {
  await requireDashboardAccess(
    "/dashboard/admin/all-blood-donation-requests",
    ["admin"]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Blood Donation Requests"
        description="Monitor every donation request, update statuses, and manage request details."
      />
      <DonationRequestsManager role="admin" />
    </div>
  )
}
