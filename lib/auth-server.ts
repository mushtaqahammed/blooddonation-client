import { cache } from "react"
import { redirect } from "next/navigation"

import { apiUrl, AUTH_COOKIE_NAME } from "@/lib/api"
import { getServerAuthToken } from "@/lib/backend-fetch"
import type { SessionUser } from "@/lib/api-types"
import {
  getDashboardHome,
  isUserRole,
  normalizeUserStatus,
  type UserRole,
  type UserStatus,
} from "@/lib/roles"

export type CurrentSession = {
  user: SessionUser
}

export const getCurrentSession = cache(
  async (): Promise<CurrentSession | null> => {
    const token = await getServerAuthToken()

    if (!token) {
      return null
    }

    try {
      const response = await fetch(apiUrl("/api/auth/me"), {
        headers: {
          Cookie: `${AUTH_COOKIE_NAME}=${token}`,
        },
        cache: "no-store",
      })

      if (!response.ok) {
        return null
      }

      const payload = (await response.json().catch(() => null)) as
        | { user?: SessionUser }
        | null

      return payload?.user ? { user: payload.user } : null
    } catch (error) {
      console.error("Unable to load the session from the backend:", error)
      return null
    }
  }
)

export async function requireSession(path: string) {
  const session = await getCurrentSession()

  if (!session) {
    redirect(`/sign-in?redirect=${encodeURIComponent(path)}`)
  }

  return session
}

export type DashboardUser = {
  id: string
  name: string
  email: string
  image: string | null
  role: UserRole
  status: UserStatus
  bloodGroup: string
  district: string
  upazila: string
}

export type DashboardAccessResult =
  | { state: "unauthenticated" }
  | {
      state: "blocked"
      user: {
        name: string
        email: string
        image: string | null
      }
    }
  | {
      state: "role-unavailable"
      user: {
        name: string
        email: string
        image: string | null
      }
    }
  | { state: "ok"; user: DashboardUser }

export const getDashboardAccess = cache(
  async (): Promise<DashboardAccessResult> => {
    const session = await getCurrentSession()

    if (!session?.user) {
      return { state: "unauthenticated" }
    }

    const user = session.user
    const baseUser = {
      name: user.name?.trim() || user.email.split("@")[0],
      email: user.email,
      image: user.image ?? null,
    }
    const status = normalizeUserStatus(user.status)

    if (status === "blocked") {
      return { state: "blocked", user: baseUser }
    }

    if (!isUserRole(user.role)) {
      return { state: "role-unavailable", user: baseUser }
    }

    return {
      state: "ok",
      user: {
        ...baseUser,
        id: user.id,
        role: user.role,
        status,
        bloodGroup:
          typeof user.bloodGroup === "string" ? user.bloodGroup : "",
        district: typeof user.district === "string" ? user.district : "",
        upazila: typeof user.upazila === "string" ? user.upazila : "",
      },
    }
  }
)

export async function requireDashboardAccess(
  path: string,
  allowedRoles?: readonly UserRole[]
): Promise<DashboardUser> {
  const access = await getDashboardAccess()

  if (access.state === "unauthenticated") {
    redirect(`/sign-in?redirect=${encodeURIComponent(path)}`)
  }

  if (access.state !== "ok") {
    redirect("/dashboard/unavailable")
  }

  if (allowedRoles && !allowedRoles.includes(access.user.role)) {
    redirect(getDashboardHome(access.user.role))
  }

  return access.user
}

export async function requireDashboardUser(path: string) {
  const access = await getDashboardAccess()

  if (access.state === "unauthenticated") {
    redirect(`/sign-in?redirect=${encodeURIComponent(path)}`)
  }

  if (access.state !== "ok") {
    redirect("/dashboard/unavailable")
  }

  return access.user
}
