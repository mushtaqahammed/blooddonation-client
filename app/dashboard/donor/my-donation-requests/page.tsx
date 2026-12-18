import Link from "next/link"
import { Plus } from "lucide-react"

import { DonationRequestsManager } from "@/components/dashboard/donation-requests-manager"
import { PageHeader } from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import { requireDashboardAccess } from "@/lib/auth-server"
import { cn } from "@/lib/utils"

export default async function MyDonationRequestsPage() {
  await requireDashboardAccess("/dashboard/donor/my-donation-requests", [
    "donor",
  ])

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Donation Requests"
        description="View, edit, update, or remove the blood donation requests you have created."
        action={
          <Link
            href="/dashboard/donor/create-donation-request"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-10 w-fit gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700"
            )}
          >
            <Plus className="size-4" aria-hidden="true" />
            Create Donation Request
          </Link>
        }
      />
      <DonationRequestsManager role="donor" />
    </div>
  )
}
