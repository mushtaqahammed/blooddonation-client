import { ProfileView } from "@/components/dashboard/profile-view"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function DonorProfilePage() {
  const user = await requireDashboardAccess("/dashboard/donor/profile", ["donor"])

  return <ProfileView user={user} />
}
