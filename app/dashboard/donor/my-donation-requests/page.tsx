import Link from "next/link"
import { Plus } from "lucide-react"

import { DonorMyRequests } from "@/components/dashboard/donor-requests"
import { PageHeader } from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import { requireDashboardAccess } from "@/lib/auth-server"
import { cn } from "@/lib/utils"

export default async function MyDonationRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>
}) {
  const user = await requireDashboardAccess(
    "/dashboard/donor/my-donation-requests",
    ["donor"]
  )
  const { created } = await searchParams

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
      <DonorMyRequests
        requester={{ name: user.name, email: user.email }}
        successMessage={
          created === "1"
            ? "Donation request created successfully."
            : undefined
        }
      />
    </div>
  )
}
