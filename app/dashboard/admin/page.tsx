import { OverviewDashboard } from "@/components/dashboard/overview-dashboard"
import { requireDashboardAccess } from "@/lib/auth-server"
import { getOverviewStats } from "@/lib/backend-data"

export default async function AdminDashboardPage() {
  const user = await requireDashboardAccess("/dashboard/admin", ["admin"])
  const stats = await getOverviewStats()

  return <OverviewDashboard user={user} stats={stats} />
}
