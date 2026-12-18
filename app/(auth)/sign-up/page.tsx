"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserPlus,
  UserRound,
  Users,
} from "lucide-react"

import { AuthField } from "@/components/auth/auth-field"
import { AuthSelectField } from "@/components/auth/auth-select-field"
import { Button } from "@/components/ui/button"
import { signUp } from "@/lib/auth-client"

const roleOptions = [
  { value: "donor", label: "Donor" },
  { value: "volunteer", label: "Volunteer" },
  { value: "admin", label: "Admin" },
] as const

type UserRole = (typeof roleOptions)[number]["value"]

function isUserRole(value: string): value is UserRole {
  return roleOptions.some((option) => option.value === value)
}

type AuthErrorLike = {
  code?: string
  message?: string
  status?: number
}

function getSignUpErrorMessage(error: AuthErrorLike): string {
  const code = error.code?.toUpperCase()
  const message = error.message ?? ""

  if (
    code === "USER_ALREADY_EXISTS" ||
    code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" ||
    error.status === 409 ||
    (error.status === 422 && /exists/i.test(message))
  ) {
    return "An account with this email address already exists."
  }

  if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") {
    return message || "Please choose a valid password."
  }

  if (code === "INVALID_EMAIL" || code === "INVALID_EMAIL_FORMAT") {
    return "Please enter a valid email address."
  }

  if (
    (error.status ?? 0) >= 500 ||
    code === "FAILED_TO_CREATE_USER" ||
    code === "FAILED_TO_CREATE_SESSION"
  ) {
    return "Something went wrong on the server. Please try again later."
  }

  return message || "Unable to create your account. Please try again."
}

const SignUpPage = () => {
  const router = useRouter()
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    const formData = new FormData(event.currentTarget)
    const data = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim().toLowerCase(),
      role: String(formData.get("role") ?? ""),
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
      callbackURL: "/",
    }

    if (!data.name) {
      setErrorMessage("Please enter your full name.")
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      setErrorMessage("Please enter a valid email address.")
      return
    }

    if (!isUserRole(data.role)) {
      setErrorMessage("Please select a valid role.")
      return
    }

    if (data.password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.")
      return
    }

    if (data.password !== data.confirmPassword) {
      setErrorMessage("Passwords do not match.")
      return
    }

    setIsSubmitting(true)

    try {
      const { data: signUpData, error } = await signUp.email({
        name: data.name,
        email: data.email,
        role: data.role,
        password: data.password,
        callbackURL: data.callbackURL,
      })

      if (error) {
        setErrorMessage(getSignUpErrorMessage(error))
        return
      }

      if (!signUpData) {
        setErrorMessage("Unable to create your account. Please try again.")
        return
      }

      try {
        const tokenResponse = await fetch("/api/auth/token", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        })

        if (!tokenResponse.ok) {
          console.error(
            "Sign-up succeeded, but generating the JWT failed:",
            tokenResponse.status,
            tokenResponse.statusText
          )
        } else {
          const { token } = (await tokenResponse.json()) as { token?: string }

          if (token) {
            console.log("Authentication token (JWT):", token)
          } else {
            console.error(
              "Sign-up succeeded, but the JWT response did not include a token."
            )
          }
        }
      } catch (tokenError) {
        console.error(
          "Sign-up succeeded, but generating the JWT failed:",
          tokenError
        )
      }

      router.push(data.callbackURL)
      router.refresh()
    } catch (error) {
      console.error("Sign-up request failed:", error)
      setErrorMessage(
        "Unable to reach the server. Please check your connection and try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <div className="mb-7 space-y-2">
        <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
          <UserPlus className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Create your account
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Join LifeDrop and help make a difference in your community.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          {errorMessage}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField
          id="signup-name"
          name="name"
          label="Full name"
          icon={UserRound}
          autoComplete="name"
          placeholder="Your full name"
          disabled={isSubmitting}
          required
        />

        <AuthField
          id="signup-email"
          name="email"
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          disabled={isSubmitting}
          required
        />

        <AuthSelectField
          id="signup-role"
          name="role"
          label="Role"
          icon={Users}
          hint="Choose your account type"
          options={roleOptions}
          defaultValue="donor"
          disabled={isSubmitting}
          required
        />

        <AuthField
          id="signup-password"
          name="password"
          label="Password"
          type="password"
          icon={LockKeyhole}
          hint="At least 8 characters"
          autoComplete="new-password"
          placeholder="Create a password"
          minLength={8}
          disabled={isSubmitting}
          required
        />

        <AuthField
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          type="password"
          icon={ShieldCheck}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          minLength={8}
          disabled={isSubmitting}
          required
        />

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-11 w-full gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5"
            aria-hidden="true"
          />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-red-600 underline-offset-4 transition-colors hover:text-red-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:text-red-400 dark:hover:text-red-300"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default SignUpPage
