import Link from "next/link"
import {
  CalendarClock,
  Droplet,
  Hospital,
  MapPin,
  ShieldCheck,
} from "lucide-react"

import {
  BloodGroupBadge,
  EmptyState,
  UrgencyBadge,
} from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import { listPublicActiveRequests } from "@/lib/backend-data"
import { formatDate, formatTime } from "@/lib/donation-types"
import { getCurrentSession } from "@/lib/auth-server"
import { getDistrictName, getUpazilaName } from "@/lib/locations"
import { isUserRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

export default async function DonationRequestsPage() {
  const [session, requests] = await Promise.all([
    getCurrentSession(),
    listPublicActiveRequests(),
  ])

  const role =
    session?.user && isUserRole(session.user.role) ? session.user.role : null
  const dashboardHref = role ? `/dashboard/${role}` : "/dashboard"

  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-red-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(127,29,29,0.28),transparent_55%)]"
      />
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="flex flex-col gap-5 rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
              <Droplet className="size-3.5" aria-hidden="true" />
              Live blood donation requests
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Donation Requests
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Browse active requests from your community. Sign in to manage
              requests or coordinate directly as a donor or volunteer.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {session ? (
              <Link
                href={dashboardHref}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700"
                )}
              >
                Go to dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 rounded-xl px-4 font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                  )}
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-10 rounded-xl bg-red-600 px-4 font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700"
                  )}
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </section>

        <section className="mt-6">
          {requests.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No active donation requests"
              description="There are no active blood donation requests right now. Please check back later."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {requests.map((request) => (
                <article
                  key={request.id}
                  className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-foreground">
                        {request.recipientName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Requested by {request.donorName}
                      </p>
                    </div>
                    <BloodGroupBadge group={request.bloodGroup} />
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    <p className="flex items-start gap-2">
                      <Hospital
                        className="mt-0.5 size-4 shrink-0 text-red-500"
                        aria-hidden="true"
                      />
                      <span className="text-foreground">
                        {request.hospitalName}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 size-4 shrink-0 text-red-500"
                        aria-hidden="true"
                      />
                      <span>
                        {getUpazilaName(request.upazila)},{" "}
                        {getDistrictName(request.district)}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <CalendarClock
                        className="mt-0.5 size-4 shrink-0 text-red-500"
                        aria-hidden="true"
                      />
                      <span>
                        Needed {formatDate(request.donationDate)}
                        {request.donationTime
                          ? ` at ${formatTime(request.donationTime)}`
                          : ""}
                      </span>
                    </p>
                  </div>

                  {request.message ? (
                    <p className="mt-3 rounded-xl bg-muted/35 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                      {request.message}
                    </p>
                  ) : null}

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                    <UrgencyBadge urgency={request.urgency} />
                    <span className="text-[0.7rem] text-muted-foreground">
                      Posted {formatDate(request.createdAt)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
