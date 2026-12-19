import type { Metadata } from "next"

import { FundingPage } from "@/components/funding/funding-page"
import { requireDashboardAccess } from "@/lib/auth-server"
import { getDashboardHome } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Funding | LifeDrop",
  description:
    "Support LifeDrop's blood donation community and view verified successful funding contributions.",
}

export const dynamic = "force-dynamic"

export default async function FundingRoutePage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>
}) {
  const user = await requireDashboardAccess("/funding")
  const { payment } = await searchParams
  const initialPaymentNotice =
    payment === "success"
      ? "success"
      : payment === "cancelled"
        ? "cancelled"
        : null

  return (
    <FundingPage
      dashboardHref={getDashboardHome(user.role)}
      initialPaymentNotice={initialPaymentNotice}
    />
  )
}
