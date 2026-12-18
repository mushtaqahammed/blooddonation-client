import { CreateDonationRequest } from "@/components/dashboard/create-donation-request"
import { PageHeader } from "@/components/dashboard/ui"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function CreateDonationRequestPage() {
  const user = await requireDashboardAccess(
    "/dashboard/donor/create-donation-request",
    ["donor"]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Donation Request"
        description="Share the details patients and volunteers need to coordinate a blood donation."
      />
      <section className="max-w-3xl rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
        <CreateDonationRequest
          requester={{ name: user.name, email: user.email }}
          defaults={{
            bloodGroup: user.bloodGroup,
            district: user.district,
            upazila: user.upazila,
          }}
        />
      </section>
    </div>
  )
}
