"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserPlus,
  UserRound,
} from "lucide-react"

import { AuthField } from "@/components/auth/auth-field"
import { Button } from "@/components/ui/button"

const SignUpPage = () => {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const data = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    }

    // TODO: Send the collected data to the authentication API later.
    console.log("Sign-up form data:", data)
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

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField
          id="signup-name"
          name="name"
          label="Full name"
          icon={UserRound}
          autoComplete="name"
          placeholder="Your full name"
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
          required
        />

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
        >
          Create account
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
