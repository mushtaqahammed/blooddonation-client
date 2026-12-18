import { FundingManager } from "@/components/dashboard/funding-manager"
import { PageHeader } from "@/components/dashboard/ui"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AdminFundingPage() {
  await requireDashboardAccess("/dashboard/admin/funding", ["admin"])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Funding"
        description="Manage funding records and track total community support."
      />
      <FundingManager role="admin" />
    </div>
  )
}
