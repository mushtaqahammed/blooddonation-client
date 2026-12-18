import { apiUrl } from "@/lib/api"
import type { SessionUser } from "@/lib/api-types"
import type { PublicSignupRole, UserRole } from "@/lib/roles"

type AuthError = {
  code?: string
  message?: string
  status?: number
}

type AuthResult<T> = {
  data: T | null
  error: AuthError | null
}

async function parseResponse<T>(
  response: Response
): Promise<AuthResult<T>> {
  const payload = (await response.json().catch(() => null)) as
    | ({ user?: T; error?: string; code?: string } & T)
    | null

  if (!response.ok) {
    return {
      data: null,
      error: {
        code: payload?.code,
        message: payload?.error,
        status: response.status,
      },
    }
  }

  return { data: payload as T, error: null }
}

function postJson(path: string, body: Record<string, unknown>) {
  return fetch(apiUrl(path), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

export const signIn = {
  async email({
    email,
    password,
    rememberMe,
    role,
  }: {
    email: string
    password: string
    rememberMe?: boolean
    role?: UserRole
  }): Promise<AuthResult<{ user: SessionUser }>> {
    const response = await postJson("/api/auth/sign-in", {
      email,
      password,
      rememberMe,
      role,
    })
    return parseResponse<{ user: SessionUser }>(response)
  },
}

export const signUp = {
  async email({
    name,
    email,
    password,
    image,
    bloodGroup,
    district,
    upazila,
    role,
  }: {
    name: string
    email: string
    password: string
    image?: string
    bloodGroup: string
    district: string
    upazila: string
    role?: PublicSignupRole
    callbackURL?: string
  }): Promise<AuthResult<{ user: SessionUser }>> {
    const response = await postJson("/api/auth/sign-up", {
      name,
      email,
      password,
      image,
      bloodGroup,
      district,
      upazila,
      role,
    })
    return parseResponse<{ user: SessionUser }>(response)
  },
}

export async function signOut(): Promise<{ error: AuthError | null }> {
  try {
    const response = await fetch(apiUrl("/api/auth/sign-out"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    })

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null
      return {
        error: {
          message: payload?.error ?? "Unable to sign out.",
          status: response.status,
        },
      }
    }

    return { error: null }
  } catch {
    return {
      error: { message: "Unable to reach the server. Please try again." },
    }
  }
}
