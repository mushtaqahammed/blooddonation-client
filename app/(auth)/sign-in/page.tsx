"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  LogIn,
  Mail,
} from "lucide-react"

import { AuthField } from "@/components/auth/auth-field"
import { AuthRoleSelector } from "@/components/auth/auth-role-selector"
import { Button } from "@/components/ui/button"
import { signIn } from "@/lib/auth-client"
import {
  isUserRole,
  ROLE_LABELS,
  type UserRole,
} from "@/lib/roles"

type AuthErrorLike = {
  code?: string
  message?: string
  status?: number
}

function describeRole(role: UserRole) {
  return role === "admin" ? "an Admin" : `a ${ROLE_LABELS[role]}`
}

function getSignInErrorMessage(error: AuthErrorLike): string {
  const code = error.code?.toUpperCase()
  const message = error.message ?? ""

  if (code === "ROLE_MISMATCH") {
    return (
      message ||
      "The selected role does not match this account's registered role. Please select the correct role and try again."
    )
  }

  if (code === "ACCOUNT_BLOCKED") {
    return (
      message ||
      "Your account has been blocked. Please contact an administrator."
    )
  }

  if (code === "ROLE_UNAVAILABLE") {
    return (
      message ||
      "Your account role is unavailable. Please contact an administrator."
    )
  }

  if (
    code === "INVALID_EMAIL_OR_PASSWORD" ||
    code === "INVALID_PASSWORD" ||
    error.status === 401
  ) {
    return "Invalid email or password. Please try again."
  }

  if (code === "INVALID_EMAIL" || code === "INVALID_EMAIL_FORMAT") {
    return "Please enter a valid email address."
  }

  if (code === "VALIDATION_ERROR") {
    return message || "Please select a valid role and try again."
  }

  if ((error.status ?? 0) >= 500) {
    return "Something went wrong on the server. Please try again later."
  }

  return message || "Unable to sign in. Please try again."
}

const SignInPage = () => {
  const router = useRouter()
  const [selectedRole, setSelectedRole] = React.useState<UserRole>("donor")
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success">(
    "idle"
  )
  const submitLockRef = React.useRef(false)
  const isSubmitting = status === "submitting"
  const isSuccess = status === "success"
  const isBusy = status !== "idle"

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitLockRef.current || isBusy) {
      return
    }

    setErrorMessage(null)

    const formData = new FormData(event.currentTarget)
    const data = {
      email: String(formData.get("email") ?? "").trim().toLowerCase(),
      password: String(formData.get("password") ?? ""),
      remember: formData.get("remember") === "on",
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      setErrorMessage("Please enter a valid email address.")
      return
    }

    if (!data.password) {
      setErrorMessage("Please enter your password.")
      return
    }

    if (!isUserRole(selectedRole)) {
      setErrorMessage("Please select a valid role.")
      return
    }

    submitLockRef.current = true
    setStatus("submitting")

    try {
      const { data: signInData, error } = await signIn.email({
        email: data.email,
        password: data.password,
        rememberMe: data.remember,
        role: selectedRole,
      })

      if (error) {
        setErrorMessage(getSignInErrorMessage(error))
        setStatus("idle")
        return
      }

      if (!signInData) {
        setErrorMessage("Unable to sign in. Please try again.")
        setStatus("idle")
        return
      }

      const actualRole = (
        signInData.user as { role?: unknown } | undefined
      )?.role

      if (!isUserRole(actualRole)) {
        setErrorMessage(
          "Your account role is unavailable. Please contact an administrator."
        )
        setStatus("idle")
        return
      }

      if (actualRole !== selectedRole) {
        setErrorMessage(
          `This account is registered as ${describeRole(
            actualRole
          )}, not ${describeRole(
            selectedRole
          )}. Please select the correct role and try again.`
        )
        setStatus("idle")
        return
      }

      setStatus("success")
      router.push("/dashboard")
      router.refresh()
    } catch (error) {
      console.error("Sign-in request failed:", error)
      setErrorMessage(
        "Unable to reach the server. Please check your connection and try again."
      )
      setStatus("idle")
    } finally {
      submitLockRef.current = false
    }
  }

  return (
    <div>
      <div className="mb-7 space-y-2">
        <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
          <LogIn className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome back
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Select your role and sign in to continue to your LifeDrop dashboard.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {isSuccess ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>Signed in successfully. Redirecting to your dashboard...</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <AuthRoleSelector
          value={selectedRole}
          onChange={setSelectedRole}
          legend="Sign in as"
          hint="Your role is verified securely against your account."
          disabled={isBusy}
        />

        <AuthField
          id="signin-email"
          name="email"
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          disabled={isBusy}
          required
        />

        <AuthField
          id="signin-password"
          name="password"
          label="Password"
          type="password"
          icon={LockKeyhole}
          autoComplete="current-password"
          placeholder="Enter your password"
          disabled={isBusy}
          required
        />

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <label
            htmlFor="signin-remember"
            className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <input
              id="signin-remember"
              name="remember"
              type="checkbox"
              disabled={isBusy}
              className="size-4 cursor-pointer rounded border-border accent-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60"
            />
            Remember me
          </label>
          <span className="text-xs text-muted-foreground">
            Stay signed in on this device
          </span>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isBusy}
          className="h-11 w-full gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all duration-200 hover:bg-red-700 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Signing in...
            </>
          ) : isSuccess ? (
            <>
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Signed in
            </>
          ) : (
            <>
              Sign in
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-red-600 underline-offset-4 transition-colors hover:text-red-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:text-red-400 dark:hover:text-red-300"
        >
          Sign up
        </Link>
      </p>
    </div>
  )
}

export default SignInPage
