import {
  CalendarClock,
  Droplet,
  Mail,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import {
  AccountStatusBadge,
  PageHeader,
  RoleBadge,
} from "@/components/dashboard/ui"
import type { DashboardUser } from "@/lib/auth-server"
import { getDistrictName, getUpazilaName } from "@/lib/locations"

export function ProfileView({ user }: { user: DashboardUser }) {
  const details = [
    {
      label: "Full name",
      value: user.name,
      icon: UserRound,
    },
    {
      label: "Email address",
      value: user.email,
      icon: Mail,
    },
    {
      label: "Blood group",
      value: user.bloodGroup || "Not provided",
      icon: Droplet,
    },
    {
      label: "District",
      value: user.district ? getDistrictName(user.district) : "Not provided",
      icon: MapPin,
    },
    {
      label: "Upazila",
      value: user.upazila ? getUpazilaName(user.upazila) : "Not provided",
      icon: MapPin,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Review the account details connected to your LifeDrop membership."
      />

      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
        <div className="border-b border-border/70 bg-red-50/60 px-5 py-5 sm:px-7 dark:bg-red-950/20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <UserAvatar user={user} className="size-20 text-xl" />
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {user.name}
              </h2>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {user.email}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <RoleBadge role={user.role} />
                <AccountStatusBadge status={user.status} />
              </div>
            </div>
          </div>
        </div>

        <dl className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-3">
          {details.map((detail) => {
            const Icon = detail.icon
            return (
              <div
                key={detail.label}
                className="rounded-xl border border-border/60 bg-muted/25 p-4"
              >
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Icon className="size-3.5" aria-hidden="true" />
                  {detail.label}
                </dt>
                <dd className="mt-2 break-words text-sm font-medium text-foreground">
                  {detail.value}
                </dd>
              </div>
            )
          })}

          <div className="rounded-xl border border-border/60 bg-muted/25 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Access role
            </dt>
            <dd className="mt-2 text-sm font-medium capitalize text-foreground">
              {user.role}
            </dd>
          </div>

          <div className="rounded-xl border border-border/60 bg-muted/25 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <CalendarClock className="size-3.5" aria-hidden="true" />
              Account status
            </dt>
            <dd className="mt-2 text-sm font-medium capitalize text-foreground">
              {user.status}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
