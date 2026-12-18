import { FundingManager } from "@/components/dashboard/funding-manager"
import { PageHeader } from "@/components/dashboard/ui"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function VolunteerFundingPage() {
  await requireDashboardAccess("/dashboard/volunteer/funding", ["volunteer"])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Funding"
        description="View funding records and total community support."
      />
      <FundingManager role="volunteer" />
    </div>
  )
}
