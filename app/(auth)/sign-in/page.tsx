"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, LockKeyhole, LogIn, Mail } from "lucide-react"

import { AuthField } from "@/components/auth/auth-field"
import { Button } from "@/components/ui/button"
import { signIn } from "@/lib/auth-client"
import { isUserRole } from "@/lib/roles"

type AuthErrorLike = {
  code?: string
  message?: string
  status?: number
}

function getSignInErrorMessage(error: AuthErrorLike): string {
  const code = error.code?.toUpperCase()
  const message = error.message ?? ""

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

  if ((error.status ?? 0) >= 500) {
    return "Something went wrong on the server. Please try again later."
  }

  return message || "Unable to sign in. Please try again."
}

function getRedirectPath() {
  const params = new URLSearchParams(window.location.search)
  const requested = params.get("redirect") ?? params.get("callbackURL")

  if (requested?.startsWith("/") && !requested.startsWith("//")) {
    return requested
  }

  return null
}

const SignInPage = () => {
  const router = useRouter()
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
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

    setIsSubmitting(true)

    try {
      const { data: signInData, error } = await signIn.email({
        email: data.email,
        password: data.password,
        rememberMe: data.remember,
      })

      if (error) {
        setErrorMessage(getSignInErrorMessage(error))
        return
      }

      if (!signInData) {
        setErrorMessage("Unable to sign in. Please try again.")
        return
      }

      const requestedPath = getRedirectPath()
      const userRole = (
        signInData.user as { role?: unknown } | undefined
      )?.role
      const roleHome = isUserRole(userRole)
        ? `/dashboard/${userRole}`
        : "/dashboard"
      const redirectTo =
        requestedPath && requestedPath !== "/" && requestedPath !== "/dashboard"
          ? requestedPath
          : roleHome

      router.push(redirectTo)
      router.refresh()
    } catch (error) {
      console.error("Sign-in request failed:", error)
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
          <LogIn className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome back
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sign in to continue to your LifeDrop account.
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
          id="signin-email"
          name="email"
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          disabled={isSubmitting}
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
          disabled={isSubmitting}
          required
        />

        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="signin-remember"
            className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <input
              id="signin-remember"
              name="remember"
              type="checkbox"
              disabled={isSubmitting}
              className="size-4 cursor-pointer rounded border-border accent-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            />
            Remember me
          </label>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-11 w-full gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5"
            aria-hidden="true"
          />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-red-600 underline-offset-4 transition-colors hover:text-red-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:text-red-400 dark:hover:text-red-300"
        >
          Register
        </Link>
      </p>
    </div>
  )
}

export default SignInPage
