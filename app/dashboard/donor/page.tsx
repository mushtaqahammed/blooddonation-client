import { DonorHome } from "@/components/dashboard/donor-home"
import { requireDashboardAccess } from "@/lib/auth-server"
import { getDonorStats } from "@/lib/backend-data"

export default async function DonorDashboardPage() {
  const user = await requireDashboardAccess("/dashboard/donor", ["donor"])
  const stats = await getDonorStats()

  return <DonorHome user={user} stats={stats} />
}
