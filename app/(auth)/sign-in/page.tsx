"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, LockKeyhole, LogIn, Mail } from "lucide-react"

import { AuthField } from "@/components/auth/auth-field"
import { Button } from "@/components/ui/button"

const SignInPage = () => {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const data = {
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      remember: formData.get("remember") === "on",
    }

    // TODO: Send the collected data to the authentication API later.
    console.log("Sign-in form data:", data)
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

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField
          id="signin-email"
          name="email"
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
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
              className="size-4 cursor-pointer rounded border-border accent-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            />
            Remember me
          </label>
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
        >
          Sign in
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5"
            aria-hidden="true"
          />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to LifeDrop?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-red-600 underline-offset-4 transition-colors hover:text-red-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:text-red-400 dark:hover:text-red-300"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}

export default SignInPage
