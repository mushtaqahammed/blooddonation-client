"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Loader2,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react"

import { PaymentStatusBadge } from "@/components/payment/payment-status-badge"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import {
  formatPaymentAmount,
  formatPaymentDate,
  type PaymentRecord,
} from "@/lib/payments"
import { cn } from "@/lib/utils"

function getErrorMessage(payload: unknown, fallback: string) {
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string" &&
    payload.error.trim()
  ) {
    return payload.error
  }

  return fallback
}

function PaymentDetails({ payment }: { payment: PaymentRecord }) {
  const reference =
    payment.stripePaymentIntentId ?? payment.stripeSessionId ?? payment.id
  const dateLabel =
    payment.status === "paid"
      ? "Paid on"
      : payment.status === "expired"
        ? "Expired on"
        : payment.status === "failed"
          ? "Failed on"
          : "Started on"
  const dateValue =
    payment.status === "paid"
      ? payment.paidAt ?? payment.updatedAt
      : payment.status === "expired"
        ? payment.expiredAt ?? payment.updatedAt
        : payment.status === "failed"
          ? payment.failedAt ?? payment.updatedAt
          : payment.createdAt

  return (
    <div className="rounded-2xl border border-border/70 bg-muted/20 p-5 text-left">
      <dl className="divide-y divide-border/60 text-sm">
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="font-semibold text-foreground tabular-nums">
            {formatPaymentAmount(payment.amount, payment.currency)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-muted-foreground">Payment option</dt>
          <dd className="text-right font-medium text-foreground">
            {payment.optionName}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-muted-foreground">Payment type</dt>
          <dd className="font-medium text-foreground">One-time payment</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-muted-foreground">Status</dt>
          <dd>
            <PaymentStatusBadge status={payment.status} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-muted-foreground">{dateLabel}</dt>
          <dd className="text-right font-medium text-foreground">
            {formatPaymentDate(dateValue)}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-muted-foreground">Reference</dt>
          <dd className="min-w-0 break-all text-right font-mono text-xs font-medium text-foreground">
            {reference}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function PaymentSuccess() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")?.trim() ?? ""
  const fromFunding = searchParams.get("from") === "funding"
  const [payment, setPayment] = React.useState<PaymentRecord | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadToken, setReloadToken] = React.useState(0)
  const pendingRefreshCount = React.useRef(0)

  React.useEffect(() => {
    if (!sessionId) {
      return
    }

    const controller = new AbortController()

    async function loadPayment() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await apiFetch(
          `/api/payments/session/${encodeURIComponent(sessionId)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        )
        const payload = (await response.json().catch(() => null)) as
          | { payment?: PaymentRecord; error?: string }
          | null

        if (!response.ok) {
          throw new Error(
            getErrorMessage(payload, "Unable to verify your payment.")
          )
        }

        if (!payload?.payment) {
          throw new Error("Unable to verify your payment.")
        }

        setPayment(payload.payment)
      } catch (loadError) {
        if (controller.signal.aborted) {
          return
        }

        setPayment(null)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to verify your payment."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadPayment()

    return () => controller.abort()
  }, [sessionId, reloadToken])

  React.useEffect(() => {
    if (payment?.status !== "pending") {
      pendingRefreshCount.current = 0
      return
    }

    if (pendingRefreshCount.current >= 5) {
      return
    }

    const timer = window.setTimeout(() => {
      pendingRefreshCount.current += 1
      setReloadToken((token) => token + 1)
    }, 4000)

    return () => window.clearTimeout(timer)
  }, [payment?.status, reloadToken])

  const isPaid = payment?.status === "paid"
  const isPending = payment?.status === "pending"

  const failureMessage =
    payment?.status === "canceled"
      ? "This checkout was cancelled. You have not been charged."
      : payment?.status === "expired"
        ? "This checkout session expired before the payment was completed. You have not been charged."
        : "The payment could not be completed. You have not been charged."

  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-red-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(127,29,29,0.28),transparent_55%)]"
      />

      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
        <section className="overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-sm">
          {!sessionId || error ? (
            <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
              <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
                <CircleAlert className="size-8" aria-hidden="true" />
              </span>
              <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Unable to verify payment
              </h1>
              <p
                role="alert"
                className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground"
              >
                {error ??
                  "Missing payment reference. Please return to the payment page and try again."}
              </p>
              <div className="mt-7 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
                {sessionId ? (
                  <button
                    type="button"
                    onClick={() => setReloadToken((token) => token + 1)}
                    disabled={isLoading}
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "h-11 cursor-pointer gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-60"
                    )}
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Try again
                  </button>
                ) : null}
                <Link
                  href={fromFunding ? "/funding" : "/payment"}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 gap-2 rounded-full px-6 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-500/40 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                  )}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  {fromFunding ? "Back to Funding" : "Back to Payment"}
                </Link>
              </div>
            </div>
          ) : !payment && isLoading ? (
            <div
              role="status"
              className="flex flex-col items-center justify-center px-6 py-16 text-center"
            >
              <Loader2
                className="size-8 animate-spin text-red-600 dark:text-red-400"
                aria-hidden="true"
              />
              <p className="mt-4 text-sm font-medium text-foreground">
                Checking your payment status...
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Please wait while we confirm your payment with Stripe.
              </p>
            </div>
          ) : payment && isPaid ? (
            <>
              <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-600 px-6 py-8 text-center text-white sm:px-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-white/10 blur-2xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]"
                />
                <div className="relative">
                  <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                    <CheckCircle2 className="size-8" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-emerald-50/90">
                    {fromFunding ? "Funding confirmed" : "Payment confirmed"}
                  </p>
                  <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                    {fromFunding
                      ? "Thank you for funding LifeDrop"
                      : "Thank you for supporting LifeDrop"}
                  </h1>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-emerald-50/90">
                    {fromFunding
                      ? "Your funding contribution was completed and verified by our server. It has been added to the verified funding total."
                      : "Your payment was completed and verified by our server. A record has been added to your payment history."}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <PaymentDetails payment={payment} />

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Verified securely through Stripe
                </div>

                <div className="mt-6 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
                  <Link
                    href={fromFunding ? "/funding?payment=success" : "/payment#payment-history"}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "h-11 gap-2 rounded-full px-6 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-500/40 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                    )}
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    {fromFunding ? "Back to Funding" : "View payment history"}
                  </Link>
                  <Link
                    href="/"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "h-11 gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
                    )}
                  >
                    Back to Home
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </>
          ) : payment && isPending ? (
            <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
              <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300">
                <Clock3 className="size-8" aria-hidden="true" />
              </span>
              <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Payment is being processed
              </h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                Stripe has not confirmed this payment yet. This can take a few
                moments after checkout. You can check the status again below.
              </p>

              <div className="mt-6">
                <PaymentDetails payment={payment} />
              </div>

              <div className="mt-6 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
                <Link
                  href={fromFunding ? "/funding" : "/payment"}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 gap-2 rounded-full px-6 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-500/40 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                  )}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  {fromFunding ? "Back to Funding" : "Back to Payment"}
                </Link>
                <button
                  type="button"
                  onClick={() => setReloadToken((token) => token + 1)}
                  disabled={isLoading}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 cursor-pointer gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-60"
                  )}
                >
                  {isLoading ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <RefreshCw className="size-4" aria-hidden="true" />
                  )}
                  {isLoading ? "Checking..." : "Check payment status"}
                </button>
              </div>
            </div>
          ) : payment ? (
            <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
              <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
                <XCircle className="size-8" aria-hidden="true" />
              </span>
              <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Payment not completed
              </h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                {failureMessage}
              </p>

              <div className="mt-6">
                <PaymentDetails payment={payment} />
              </div>

              <div className="mt-6 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 gap-2 rounded-full px-6 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-500/40 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                  )}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back to Home
                </Link>
                <Link
                  href={fromFunding ? "/funding" : "/payment"}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
                  )}
                >
                  Try again
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div
              role="status"
              className="flex flex-col items-center justify-center px-6 py-16 text-center"
            >
              <Loader2
                className="size-8 animate-spin text-red-600 dark:text-red-400"
                aria-hidden="true"
              />
              <p className="mt-4 text-sm font-medium text-foreground">
                Checking your payment status...
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
