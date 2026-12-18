export const USER_ROLES = ["admin", "donor", "volunteer"] as const

export type UserRole = (typeof USER_ROLES)[number]

/** Roles the public sign-up form is allowed to create. */
export const PUBLIC_SIGNUP_ROLES = ["donor", "volunteer"] as const

export type PublicSignupRole = (typeof PUBLIC_SIGNUP_ROLES)[number]

export function isPublicSignupRole(value: unknown): value is PublicSignupRole {
  return (
    typeof value === "string" &&
    (PUBLIC_SIGNUP_ROLES as readonly string[]).includes(value)
  )
}

export const USER_STATUSES = ["active", "blocked"] as const

export type UserStatus = (typeof USER_STATUSES)[number]

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  donor: "Donor",
  volunteer: "Volunteer",
}

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  )
}

export function isUserStatus(value: unknown): value is UserStatus {
  return (
    typeof value === "string" &&
    (USER_STATUSES as readonly string[]).includes(value)
  )
}

/** Existing users created before the status field existed are active. */
export function normalizeUserStatus(value: unknown): UserStatus {
  return value === "blocked" ? "blocked" : "active"
}

export function getDashboardHome(role: UserRole) {
  return `/dashboard/${role}`
}
