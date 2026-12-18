import { ProfileView } from "@/components/dashboard/profile-view"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AdminProfilePage() {
  const user = await requireDashboardAccess("/dashboard/admin/profile", ["admin"])

  return <ProfileView user={user} />
}
