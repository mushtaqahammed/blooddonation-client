import { UsersManager } from "@/components/dashboard/users-manager"
import { PageHeader } from "@/components/dashboard/ui"
import { requireDashboardAccess } from "@/lib/auth-server"

export default async function AllUsersPage() {
  const user = await requireDashboardAccess("/dashboard/admin/all-users", [
    "admin",
  ])

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Users"
        description="Search users, manage account roles, and block or unblock accounts."
      />
      <UsersManager currentUserId={user.id} />
    </div>
  )
}
