import { AdminAllDonationRequests } from "@/components/dashboard/donor-requests"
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
        description="Review every donation request, filter by status, update progress, and manage request details."
      />
      <AdminAllDonationRequests />
    </div>
  )
}
