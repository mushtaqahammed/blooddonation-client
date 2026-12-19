import { OverviewDashboard } from "@/components/dashboard/overview-dashboard"
import { requireDashboardAccess } from "@/lib/auth-server"
import { getOverviewStats } from "@/lib/backend-data"

export const dynamic = "force-dynamic"

export default async function VolunteerDashboardPage() {
  const user = await requireDashboardAccess("/dashboard/volunteer", ["volunteer"])
  const stats = await getOverviewStats()

  return <OverviewDashboard user={user} stats={stats} />
}
