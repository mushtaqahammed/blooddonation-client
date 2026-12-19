"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Clock,
  CreditCard,
  History,
  Loader2,
  LockKeyhole,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
} from "lucide-react"

import { PaymentStatusBadge } from "@/components/payment/payment-status-badge"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import {
  formatPaymentAmount,
  formatPaymentDate,
  isStripeCheckoutUrl,
  type PaymentOption,
  type PaymentRecord,
} from "@/lib/payments"
import { cn } from "@/lib/utils"

const paymentSteps = [
  {
    title: "Review your payment information",
    description:
      "Choose an option and check the summary before continuing to checkout.",
  },
  {
    title: "Continue to Stripe",
    description:
      "You will be redirected to Stripe's secure checkout page to complete your payment.",
  },
  {
    title: "Return to LifeDrop",
    description:
      "Once Stripe confirms your payment, you will be brought back to LifeDrop.",
  },
] as const

const securityPoints = [
  "Payments are processed securely by Stripe.",
  "LifeDrop never stores your card details.",
  "Payment status is verified by our server, not by the browser redirect.",
] as const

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

export function PaymentCheckout({
  user,
}: {
  user: { name: string; email: string }
}) {
  const router = useRouter()
  const [options, setOptions] = React.useState<PaymentOption[]>([])
  const [selectedOptionId, setSelectedOptionId] = React.useState("")
  const [isLoadingOptions, setIsLoadingOptions] = React.useState(true)
  const [optionsError, setOptionsError] = React.useState<string | null>(null)
  const [optionsReloadToken, setOptionsReloadToken] = React.useState(0)
  const [isStartingCheckout, setIsStartingCheckout] = React.useState(false)
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null)
  const [payments, setPayments] = React.useState<PaymentRecord[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = React.useState(true)
  const [historyError, setHistoryError] = React.useState<string | null>(null)
  const [historyReloadToken, setHistoryReloadToken] = React.useState(0)
  const checkoutLock = React.useRef(false)

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadOptions() {
      setIsLoadingOptions(true)
      setOptionsError(null)

      try {
        const response = await apiFetch("/api/payments/options", {
          signal: controller.signal,
          cache: "no-store",
        })
        const payload = (await response.json().catch(() => null)) as
          | { options?: PaymentOption[]; error?: string }
          | null

        if (!response.ok) {
          throw new Error(
            getErrorMessage(payload, "Unable to load payment options.")
          )
        }

        const loadedOptions = Array.isArray(payload?.options)
          ? payload.options
          : []
        setOptions(loadedOptions)
        setSelectedOptionId((current) => {
          if (current && loadedOptions.some((option) => option.id === current)) {
            return current
          }

          return loadedOptions[0]?.id ?? ""
        })
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        setOptionsError(
          error instanceof Error
            ? error.message
            : "Unable to load payment options."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingOptions(false)
        }
      }
    }

    void loadOptions()

    return () => controller.abort()
  }, [optionsReloadToken])

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadHistory() {
      setIsLoadingHistory(true)
      setHistoryError(null)

      try {
        const response = await apiFetch("/api/payments", {
          signal: controller.signal,
          cache: "no-store",
        })
        const payload = (await response.json().catch(() => null)) as
          | { payments?: PaymentRecord[]; error?: string }
          | null

        if (!response.ok) {
          throw new Error(
            getErrorMessage(payload, "Unable to load payment history.")
          )
        }

        setPayments(Array.isArray(payload?.payments) ? payload.payments : [])
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        setHistoryError(
          error instanceof Error
            ? error.message
            : "Unable to load payment history."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingHistory(false)
        }
      }
    }

    void loadHistory()

    return () => controller.abort()
  }, [historyReloadToken])

  const selectedOption =
    options.find((option) => option.id === selectedOptionId) ?? null

  async function handlePay() {
    if (checkoutLock.current || isStartingCheckout) {
      return
    }

    if (!selectedOption) {
      setCheckoutError("Please select a payment option first.")
      return
    }

    checkoutLock.current = true
    setIsStartingCheckout(true)
    setCheckoutError(null)

    try {
      const response = await apiFetch("/api/payments/checkout-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId: selectedOption.id }),
      })
      const payload = (await response.json().catch(() => null)) as
        | {
            checkoutUrl?: string
            error?: string
            code?: string
          }
        | null

      if (response.status === 401) {
        router.push(`/sign-in?redirect=${encodeURIComponent("/payment")}`)
        router.refresh()
        return
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(payload, "Unable to start checkout. Please try again.")
        )
      }

      const checkoutUrl = payload?.checkoutUrl

      if (
        typeof checkoutUrl !== "string" ||
        !isStripeCheckoutUrl(checkoutUrl)
      ) {
        throw new Error(
          "The payment provider returned an invalid checkout link. Please try again."
        )
      }

      window.location.assign(checkoutUrl)
    } catch (error) {
      checkoutLock.current = false
      setIsStartingCheckout(false)
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Unable to start checkout. Please try again."
      )
    }
  }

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
              Choose a payment option below and review the summary, then
              continue to our secure checkout to support LifeDrop&apos;s
              mission of connecting blood donors with people who need them.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Signed in as{" "}
              <span className="font-medium text-foreground">{user.name}</span>{" "}
              ({user.email})
            </p>

            <div className="mt-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-foreground">
                  Choose a payment option
                </h2>
                <span className="text-xs text-muted-foreground">
                  One-time payment
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Payment options"
                className="mt-3 space-y-3"
              >
                {isLoadingOptions && options.length === 0 ? (
                  <div className="space-y-3" aria-hidden="true">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-24 animate-pulse rounded-2xl border border-border/60 bg-muted/40"
                      />
                    ))}
                  </div>
                ) : optionsError ? (
                  <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
                  >
                    <span>{optionsError}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setOptionsReloadToken((token) => token + 1)
                      }
                      className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white/70 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200 dark:hover:bg-red-950/70"
                    >
                      Try again
                    </button>
                  </div>
                ) : options.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">
                    No payment options are available right now.
                  </p>
                ) : (
                  options.map((option) => {
                    const checked = selectedOption?.id === option.id

                    return (
                      <label
                        key={option.id}
                        className={cn(
                          "relative flex cursor-pointer flex-col gap-2 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-red-500/50",
                          checked
                            ? "border-red-500 bg-red-50/70 ring-1 ring-red-500/25 dark:border-red-500/70 dark:bg-red-950/25"
                            : "border-border/70 bg-background hover:border-red-200 dark:hover:border-red-900/60",
                          isStartingCheckout && "cursor-not-allowed opacity-60"
                        )}
                      >
                        <input
                          type="radio"
                          name="payment-option"
                          value={option.id}
                          checked={checked}
                          onChange={() => {
                            setSelectedOptionId(option.id)
                            setCheckoutError(null)
                          }}
                          disabled={isStartingCheckout}
                          className="sr-only"
                        />
                        <span className="flex items-start justify-between gap-3">
                          <span className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "inline-flex size-4 shrink-0 items-center justify-center rounded-full border",
                                checked
                                  ? "border-red-600 text-red-600 dark:border-red-400 dark:text-red-400"
                                  : "border-muted-foreground/40"
                              )}
                            >
                              {checked ? (
                                <span className="size-2 rounded-full bg-current" />
                              ) : null}
                            </span>
                            <span className="text-sm font-semibold text-foreground">
                              {option.name}
                            </span>
                          </span>
                          <span className="shrink-0 text-base font-bold text-red-700 tabular-nums dark:text-red-300">
                            {formatPaymentAmount(
                              option.amount,
                              option.currency
                            )}
                          </span>
                        </span>
                        <span className="pl-6 text-xs leading-relaxed text-muted-foreground">
                          {option.description}
                        </span>
                      </label>
                    )
                  })
                )}
              </div>
            </div>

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
                  <dt className="text-muted-foreground">Selected option</dt>
                  <dd className="text-right font-medium text-foreground">
                    {selectedOption
                      ? `${selectedOption.name} — ${formatPaymentAmount(
                          selectedOption.amount,
                          selectedOption.currency
                        )}`
                      : "Not selected"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">Checkout</dt>
                  <dd className="text-right font-medium text-foreground">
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

              <div className="mt-6 space-y-3 rounded-2xl bg-red-950/20 p-4 ring-1 ring-white/10">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-red-100/80">Payment method</span>
                  <span className="font-semibold text-white">
                    Card or wallet via Stripe
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3 text-sm">
                  <span className="text-red-100/80">Amount</span>
                  <span className="font-semibold text-white tabular-nums">
                    {selectedOption
                      ? formatPaymentAmount(
                          selectedOption.amount,
                          selectedOption.currency
                        )
                      : "Select an option"}
                  </span>
                </div>
              </div>

              <div aria-live="polite">
                {checkoutError ? (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-2xl bg-red-950/35 px-4 py-3 text-xs leading-relaxed text-red-50 ring-1 ring-white/20"
                  >
                    <CircleAlert
                      className="mt-0.5 size-4 shrink-0 text-red-100"
                      aria-hidden="true"
                    />
                    <span>{checkoutError}</span>
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handlePay}
                disabled={
                  isStartingCheckout ||
                  isLoadingOptions ||
                  !selectedOption
                }
                aria-busy={isStartingCheckout}
                className="group mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-red-700 shadow-lg shadow-red-950/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-600 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {isStartingCheckout ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CreditCard className="size-4" aria-hidden="true" />
                )}
                {isStartingCheckout ? "Redirecting to Stripe..." : "Pay Now"}
                {!isStartingCheckout ? (
                  <ArrowRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                ) : null}
              </button>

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

        <section
          id="payment-history"
          aria-label="Payment history"
          className="mt-8 rounded-[2rem] border border-border/70 bg-card p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                <History className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Payment history
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Your recent LifeDrop payments and their current status.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setHistoryReloadToken((token) => token + 1)}
              disabled={isLoadingHistory}
              className="inline-flex h-9 w-fit cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
            >
              <RefreshCw
                className={cn(
                  "size-3.5",
                  isLoadingHistory && "animate-spin"
                )}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>

          <div className="mt-5">
            {historyError ? (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
              >
                <span>{historyError}</span>
                <button
                  type="button"
                  onClick={() => setHistoryReloadToken((token) => token + 1)}
                  className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white/70 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200 dark:hover:bg-red-950/70"
                >
                  Try again
                </button>
              </div>
            ) : isLoadingHistory && payments.length === 0 ? (
              <div className="space-y-3" aria-hidden="true">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-20 animate-pulse rounded-2xl border border-border/60 bg-muted/40"
                  />
                ))}
              </div>
            ) : payments.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <ReceiptText className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  No payments yet
                </h3>
                <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Choose a payment option above to get started. Your payments
                  will appear here after checkout begins.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                        <CreditCard className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground">
                          {payment.optionName}
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5" aria-hidden="true" />
                            {formatPaymentDate(payment.createdAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>One-time payment</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                      <p className="text-sm font-bold text-foreground tabular-nums">
                        {formatPaymentAmount(payment.amount, payment.currency)}
                      </p>
                      <PaymentStatusBadge status={payment.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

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
