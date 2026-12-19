"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Info,
  LockKeyhole,
  ReceiptText,
  ShieldCheck,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const paymentSteps = [
  {
    title: "Review your payment",
    description:
      "Check the payment information on this page before continuing.",
  },
  {
    title: "Continue to Stripe",
    description:
      "You will be redirected to Stripe's secure checkout to complete your payment.",
  },
  {
    title: "Return to LifeDrop",
    description:
      "Once payment is complete, you will be brought back to LifeDrop.",
  },
] as const

const securityPoints = [
  "Payments are processed securely by Stripe.",
  "LifeDrop never stores your card details.",
  "You can review your payment before confirming.",
] as const

export default function PaymentPage() {
  const [showCheckoutNotice, setShowCheckoutNotice] = React.useState(false)

  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-red-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(127,29,29,0.28),transparent_55%)]"
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          <section className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card p-6 shadow-sm sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <CreditCard className="size-3.5" aria-hidden="true" />
              Secure payment
            </span>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-balance text-foreground sm:text-4xl">
              Complete Your Payment
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Review your payment information below, then continue to our
              secure checkout to support LifeDrop&apos;s mission of connecting
              blood donors with people who need them.
            </p>

            <div className="mt-7 rounded-2xl border border-border/70 bg-muted/20 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-foreground">
                  Payment information
                </h2>
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <ReceiptText className="size-4" aria-hidden="true" />
                </span>
              </div>

              <dl className="mt-3 divide-y divide-border/60 text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">Payment to</dt>
                  <dd className="font-semibold text-foreground">LifeDrop</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">Payment type</dt>
                  <dd className="font-medium text-foreground">
                    One-time payment
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">Checkout</dt>
                  <dd className="font-medium text-foreground">
                    Stripe secure checkout
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-current"
                      />
                      Awaiting payment
                    </span>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-7">
              <h2 className="text-sm font-semibold text-foreground">
                What happens next
              </h2>
              <ol className="mt-4 space-y-4">
                {paymentSteps.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-600 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60"
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <aside className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-red-700 via-red-600 to-rose-600 p-6 text-white shadow-[0_30px_80px_-40px_rgba(185,28,28,0.55)] sm:p-8 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-rose-950/25 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]"
            />

            <div className="relative flex h-full flex-col">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-red-50 ring-1 ring-white/15">
                <LockKeyhole className="size-3.5" aria-hidden="true" />
                Ready when you are
              </span>

              <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                Pay securely with Stripe
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-red-50/85 sm:text-base">
                Continue to Stripe&apos;s hosted checkout page to complete your
                payment. You&apos;ll be able to review everything before you
                confirm.
              </p>

              <div className="mt-6 rounded-2xl bg-red-950/20 p-4 ring-1 ring-white/10">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-red-100/80">Payment method</span>
                  <span className="font-semibold text-white">
                    Card or wallet via Stripe
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCheckoutNotice(true)}
                className="group mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-red-700 shadow-lg shadow-red-950/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-600"
              >
                <CreditCard className="size-4" aria-hidden="true" />
                Pay Now
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <div aria-live="polite">
                {showCheckoutNotice ? (
                  <div
                    role="status"
                    className="mt-4 flex items-start gap-2.5 rounded-2xl bg-red-950/25 px-4 py-3 text-xs leading-relaxed text-red-50 ring-1 ring-white/15"
                  >
                    <Info
                      className="mt-0.5 size-4 shrink-0 text-red-100"
                      aria-hidden="true"
                    />
                    <span>
                      Stripe checkout is not connected yet. The payment flow
                      will be available soon.
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="mt-8 border-t border-white/15 pt-6">
                <p className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-wider text-red-50/80">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Protected payment
                </p>
                <ul className="mt-4 space-y-3 text-sm">
                  {securityPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-red-100"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed text-red-50/90">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 gap-2 rounded-full px-5 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-500/40 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  )
}
