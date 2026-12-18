import { ProfileView } from "@/components/dashboard/profile-view"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function VolunteerProfilePage() {
  const user = await requireDashboardAccess("/dashboard/volunteer/profile", [
    "volunteer",
  ])

  return <ProfileView user={user} />
}
