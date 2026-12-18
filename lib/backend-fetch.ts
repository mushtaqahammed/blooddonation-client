import { cookies } from "next/headers"

import { apiUrl, AUTH_COOKIE_NAME } from "@/lib/api"

export async function getServerAuthToken() {
  const cookieStore = await cookies()
  return cookieStore.get(AUTH_COOKIE_NAME)?.value ?? null
}

function authHeaders(token: string) {
  return {
    Cookie: `${AUTH_COOKIE_NAME}=${token}`,
  }
}

export async function fetchBackendWithSession<T>(path: string): Promise<T> {
  const token = await getServerAuthToken()

  if (!token) {
    throw new Error("You must be signed in to continue.")
  }

  const response = await fetch(apiUrl(path), {
    headers: authHeaders(token),
    cache: "no-store",
  })
  const payload = (await response.json().catch(() => null)) as
    | { error?: string }
    | null

  if (!response.ok) {
    throw new Error(payload?.error ?? "Unable to load data from the server.")
  }

  return payload as T
}

export async function fetchPublicBackend<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path), {
    cache: "no-store",
  })
  const payload = (await response.json().catch(() => null)) as
    | { error?: string }
    | null

  if (!response.ok) {
    throw new Error(payload?.error ?? "Unable to load data from the server.")
  }

  return payload as T
}
