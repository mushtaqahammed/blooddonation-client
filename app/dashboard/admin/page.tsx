import { AdminDashboard } from "@/components/dashboard/admin-dashboard"
import { requireDashboardAccess } from "@/lib/auth-server"
import { getAdminStats } from "@/lib/backend-data"

export const dynamic = "force-dynamic"

export default async function AdminDashboardPage() {
  const user = await requireDashboardAccess("/dashboard/admin", ["admin"])
  const stats = await getAdminStats()

  return <AdminDashboard user={user} stats={stats} />
}
