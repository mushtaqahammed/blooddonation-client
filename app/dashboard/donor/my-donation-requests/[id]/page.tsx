import Link from "next/link"
import {
  ArrowLeft,
  CalendarClock,
  Clock3,
  FileText,
  Hospital,
  Mail,
  MapPin,
  UserRound,
} from "lucide-react"

import {
  BloodGroupBadge,
  PageHeader,
  StatusBadge,
} from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import { getDonationRequestById } from "@/lib/backend-data"
import { requireDashboardAccess } from "@/lib/auth-server"
import {
  formatDate,
  formatTime,
  type DonationRequest,
} from "@/lib/donation-types"
import { getDistrictName, getUpazilaName } from "@/lib/locations"
import { cn } from "@/lib/utils"

function DetailItem({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof UserRound
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl bg-muted/30 px-4 py-3">
      <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-1.5 break-words text-sm font-medium text-foreground">
        {children}
      </dd>
    </div>
  )
}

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

  if (!request) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Donation Request Details"
          description="View the full details of your donation request."
        />
        <section className="rounded-2xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-10">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <FileText className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            Donation request not found
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            This donation request does not exist, was removed, or is not
            available to your account.
          </p>
          <Link
            href="/dashboard/donor/my-donation-requests"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "mt-5 h-10 gap-2 rounded-xl px-4 font-semibold"
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to My Donation Requests
          </Link>
        </section>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Donation Request Details"
        description="View the full details of your donation request."
        action={
          <Link
            href="/dashboard/donor/my-donation-requests"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 w-fit gap-2 rounded-xl px-4 font-semibold"
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to requests
          </Link>
        }
      />

      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 border-b border-border/60 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recipient
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {request.recipientName}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Hospital className="size-4 shrink-0" aria-hidden="true" />
              {request.hospitalName}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <BloodGroupBadge group={request.bloodGroup} />
            <StatusBadge status={request.status} />
          </div>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem icon={MapPin} label="Recipient location">
            {getUpazilaName(request.upazila)},{" "}
            {getDistrictName(request.district)}
          </DetailItem>
          <DetailItem icon={CalendarClock} label="Donation date">
            {formatDate(request.donationDate)}
          </DetailItem>
          <DetailItem icon={Clock3} label="Donation time">
            {request.donationTime
              ? formatTime(request.donationTime)
              : "Not specified"}
          </DetailItem>
          <div className="sm:col-span-2 lg:col-span-3">
            <DetailItem icon={MapPin} label="Full address">
              {request.address || "Not specified"}
            </DetailItem>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <DetailItem icon={FileText} label="Request message">
              <span className="whitespace-pre-wrap font-normal leading-relaxed">
                {request.message || "No message provided."}
              </span>
            </DetailItem>
          </div>
          <DetailItem icon={UserRound} label="Requester">
            {request.donorName}
          </DetailItem>
          <DetailItem icon={Mail} label="Requester email">
            {request.donorEmail || "Not available"}
          </DetailItem>
          <DetailItem icon={Clock3} label="Created">
            {formatDate(request.createdAt)}
          </DetailItem>
        </dl>
      </section>
    </div>
  )
}
