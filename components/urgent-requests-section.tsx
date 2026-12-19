import Link from "next/link"
import {
  ArrowRight,
  CalendarClock,
  CircleAlert,
  Hospital,
  MapPin,
  Siren,
  ShieldCheck,
} from "lucide-react"

import {
  BloodGroupBadge,
  EmptyState,
  StatusBadge,
  UrgencyBadge,
} from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import { listPublicActiveRequests } from "@/lib/backend-data"
import { isBloodGroup } from "@/lib/blood-groups"
import {
  formatDate,
  formatTime,
  isDonationStatus,
  isUrgencyLevel,
  type DonationRequest,
  type UrgencyLevel,
} from "@/lib/donation-types"
import { getDistrictName, getUpazilaName } from "@/lib/locations"
import { cn } from "@/lib/utils"

const MAX_FEATURED_REQUESTS = 3

const urgencyPriority: Record<UrgencyLevel, number> = {
  critical: 0,
  urgent: 1,
  normal: 2,
}

function isValidUrgentRequest(request: DonationRequest): boolean {
  if (!request || typeof request.id !== "string" || !request.id.trim()) {
    return false
  }

  if (!isBloodGroup(request.bloodGroup)) {
    return false
  }

  if (!isDonationStatus(request.status) || !isUrgencyLevel(request.urgency)) {
    return false
  }

  const isActive = request.status === "pending" || request.status === "inprogress"
  const isUrgent = request.urgency === "critical" || request.urgency === "urgent"

  if (!isActive || !isUrgent) {
    return false
  }

  return Boolean(
    request.recipientName?.trim() &&
      request.hospitalName?.trim() &&
      request.donationDate?.trim()
  )
}

function getDonationTime(value: string) {
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? Number.MAX_SAFE_INTEGER : time
}

function selectUrgentRequests(requests: DonationRequest[]) {
  if (!Array.isArray(requests)) {
    return []
  }

  return requests
    .filter(isValidUrgentRequest)
    .sort(
      (a, b) =>
        urgencyPriority[a.urgency] - urgencyPriority[b.urgency] ||
        getDonationTime(a.donationDate) - getDonationTime(b.donationDate)
    )
    .slice(0, MAX_FEATURED_REQUESTS)
}

export async function UrgentRequestsSection() {
  let urgentRequests: DonationRequest[] = []
  let hasError = false

  try {
    const requests = await listPublicActiveRequests()
    urgentRequests = selectUrgentRequests(requests)
  } catch (error) {
    console.error("Unable to load urgent blood requests:", error)
    hasError = true
  }

  return (
    <section
      aria-labelledby="urgent-requests-heading"
      className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
    >
      <UrgentRequestsHeader />

      {hasError ? (
        <div className="mt-8">
          <EmptyState
            icon={CircleAlert}
            title="Unable to load urgent requests"
            description="We couldn't reach the donation network right now. Please try again shortly, or browse all requests directly."
            action={
              <Link
                href="/donation-requests"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 rounded-full px-5 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                )}
              >
                Browse All Requests
              </Link>
            }
          />
        </div>
      ) : urgentRequests.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={ShieldCheck}
            title="No urgent blood requests right now"
            description="That's good news. There are no critical or urgent requests at the moment. You can still browse all active requests or register as a donor to be ready when someone needs help."
            action={
              <div className="flex flex-wrap justify-center gap-2.5">
                <Link
                  href="/donation-requests"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 rounded-full px-5 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                  )}
                >
                  View All Requests
                </Link>
                <Link
                  href="/sign-up"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-10 rounded-full bg-red-600 px-5 text-sm font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700"
                  )}
                >
                  Join as a Donor
                </Link>
              </div>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {urgentRequests.map((request) => (
            <UrgentRequestCard key={request.id} request={request} />
          ))}
        </div>
      )}
    </section>
  )
}

export function UrgentRequestsSkeleton() {
  return (
    <section
      aria-label="Loading urgent blood requests"
      className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
    >
      <UrgentRequestsHeader />
      <div
        role="status"
        className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        <span className="sr-only">Loading urgent blood requests...</span>
        {Array.from({ length: MAX_FEATURED_REQUESTS }).map((_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <span className="block h-3 w-16 animate-pulse rounded-full bg-muted" />
                <span className="block h-5 w-36 animate-pulse rounded-full bg-muted" />
              </div>
              <span className="block h-12 w-16 animate-pulse rounded-2xl bg-muted" />
            </div>
            <div className="mt-4 flex gap-2">
              <span className="block h-6 w-20 animate-pulse rounded-full bg-muted" />
              <span className="block h-6 w-20 animate-pulse rounded-full bg-muted" />
            </div>
            <div className="mt-5 space-y-3">
              {Array.from({ length: 3 }).map((_, row) => (
                <div key={row} className="flex items-center gap-3">
                  <span className="block size-8 shrink-0 animate-pulse rounded-lg bg-muted" />
                  <span className="block h-4 flex-1 animate-pulse rounded-full bg-muted" />
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
              <span className="block h-3.5 w-24 animate-pulse rounded-full bg-muted" />
              <span className="block h-8 w-24 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function UrgentRequestsHeader() {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <Siren className="size-3.5" aria-hidden="true" />
          Urgent blood requests
        </span>
        <h2
          id="urgent-requests-heading"
          className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          Help someone near you today
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Real requests from your community that need immediate attention.
          Check the blood group, hospital, and date — then step in if you can.
        </p>
      </div>

      <Link
        href="/donation-requests"
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "h-11 w-full shrink-0 justify-center gap-2 rounded-full px-5 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-500/40 sm:w-auto dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
        )}
      >
        View All Requests
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  )
}

function UrgentRequestCard({ request }: { request: DonationRequest }) {
  const location = [
    getUpazilaName(request.upazila),
    getDistrictName(request.district),
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:shadow-lg hover:shadow-red-950/5 dark:hover:border-red-900/60 dark:hover:shadow-black/20 sm:p-6">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-600 to-rose-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">
            Patient
          </p>
          <h3 className="mt-1 break-words text-lg font-semibold leading-snug text-foreground">
            {request.recipientName}
          </h3>
        </div>
        <BloodGroupBadge
          group={request.bloodGroup}
          className="min-w-16 shrink-0 rounded-2xl px-3.5 py-2.5 text-lg shadow-md shadow-red-600/20"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <UrgencyBadge urgency={request.urgency} />
        <StatusBadge status={request.status} />
      </div>

      <ul className="mt-5 space-y-3 text-sm">
        <li className="flex items-start gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <Hospital className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Hospital</p>
            <p className="break-words font-medium text-foreground">
              {request.hospitalName}
            </p>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <MapPin className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Location</p>
            <p className="break-words font-medium text-foreground">
              {location || "Location not specified"}
            </p>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <CalendarClock className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Needed by</p>
            <p className="font-medium text-foreground">
              {formatDate(request.donationDate)}
              {request.donationTime
                ? ` at ${formatTime(request.donationTime)}`
                : ""}
            </p>
          </div>
        </li>
      </ul>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/60 pt-4">
        <span className="text-xs text-muted-foreground">
          Posted {formatDate(request.createdAt)}
        </span>
        <Link
          href="/sign-up"
          aria-label={`Donate now for ${request.recipientName}'s ${request.bloodGroup} request`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-red-600/20 transition-all duration-200 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          Donate Now
          <ArrowRight
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  )
}
