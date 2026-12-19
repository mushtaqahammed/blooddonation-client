"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  CreditCard,
  HeartHandshake,
  Loader2,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react"

import { Modal } from "@/components/dashboard/modal"
import { ErrorBanner, inputClassName } from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import {
  FUNDING_MAX_AMOUNT,
  FUNDING_MIN_AMOUNT,
  FUNDING_QUICK_AMOUNTS,
  formatMajorFundingAmount,
  validateFundingAmount,
} from "@/lib/funding"
import { isStripeCheckoutUrl } from "@/lib/payments"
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

export function GiveFundModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [amount, setAmount] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const submitLock = React.useRef(false)

  const amountValidation = validateFundingAmount(amount)
  const previewAmount = amountValidation.ok ? amountValidation.value : null

  function closeModal() {
    if (submitLock.current) {
      return
    }

    onClose()
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitLock.current || isSubmitting) {
      return
    }

    const validation = validateFundingAmount(amount)

    if (!validation.ok) {
      setError(validation.error)
      return
    }

    submitLock.current = true
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await apiFetch("/api/funding/checkout-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: validation.amount }),
      })
      const payload = (await response.json().catch(() => null)) as
        | { checkoutUrl?: string; error?: string }
        | null

      if (response.status === 401) {
        router.push(`/sign-in?redirect=${encodeURIComponent("/funding")}`)
        router.refresh()
        return
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            payload,
            "Unable to start your funding checkout. Please try again."
          )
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
    } catch (submitError) {
      submitLock.current = false
      setIsSubmitting(false)
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to start your funding checkout. Please try again."
      )
    }
  }

  return (
    <Modal
      open
      onClose={closeModal}
      title="Give Fund"
      description="Your one-time contribution helps keep LifeDrop's lifesaving blood donation network running."
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-2xl border border-red-200/70 bg-gradient-to-br from-red-50 via-rose-50 to-background p-4 dark:border-red-900/50 dark:from-red-950/40 dark:via-rose-950/20 dark:to-background">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm shadow-red-600/25">
            <HeartHandshake className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Support the gift of life
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Every verified contribution strengthens LifeDrop&apos;s work
              connecting donors with people who need blood.
            </p>
          </div>
        </div>

        {error ? <ErrorBanner message={error} /> : null}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-2.5">
            <label
              htmlFor="give-fund-amount"
              className="text-sm font-medium text-foreground"
            >
              Funding amount (BDT) <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base font-semibold text-muted-foreground"
              >
                ৳
              </span>
              <input
                id="give-fund-amount"
                name="amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                autoFocus
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value)
                  if (error) {
                    setError(null)
                  }
                }}
                placeholder="Enter any amount"
                disabled={isSubmitting}
                aria-describedby="give-fund-amount-help"
                aria-invalid={error ? true : undefined}
                className={cn(
                  inputClassName,
                  "h-12 pl-9 text-base font-semibold tabular-nums"
                )}
              />
            </div>
            <p id="give-fund-amount-help" className="text-xs text-muted-foreground">
              Enter any amount from {formatMajorFundingAmount(FUNDING_MIN_AMOUNT)}{" "}
              to {formatMajorFundingAmount(FUNDING_MAX_AMOUNT)}. Up to 2 decimal
              places.
            </p>

            <div className="grid grid-cols-4 gap-2">
              {FUNDING_QUICK_AMOUNTS.map((quickAmount) => {
                const selected = amount.trim() === String(quickAmount)

                return (
                  <button
                    key={quickAmount}
                    type="button"
                    onClick={() => {
                      setAmount(String(quickAmount))
                      if (error) {
                        setError(null)
                      }
                    }}
                    disabled={isSubmitting}
                    aria-pressed={selected}
                    className={cn(
                      "h-9 cursor-pointer rounded-xl border text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-60",
                      selected
                        ? "border-red-500 bg-red-50 text-red-700 dark:border-red-500/70 dark:bg-red-950/40 dark:text-red-300"
                        : "border-border bg-background text-foreground hover:border-red-200 hover:bg-red-50/70 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/25 dark:hover:text-red-300"
                    )}
                  >
                    {formatMajorFundingAmount(quickAmount)}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <CreditCard className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    Card or wallet via Stripe
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Supported payment method
                  </p>
                </div>
              </div>
              <ShieldCheck
                className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              You&apos;ll continue to Stripe&apos;s secure hosted checkout to
              complete your one-time contribution. LifeDrop never stores your
              card details.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-border/70 bg-background/60 p-3">
              <dt className="text-muted-foreground">One-time gift</dt>
              <dd className="mt-1 text-sm font-bold text-foreground tabular-nums">
                {previewAmount !== null
                  ? formatMajorFundingAmount(previewAmount)
                  : "Enter an amount"}
              </dd>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/60 p-3">
              <dt className="text-muted-foreground">Checkout</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                Stripe secure checkout
              </dd>
            </div>
          </dl>

          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={closeModal}
              disabled={isSubmitting}
              className="h-11 rounded-xl px-4"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="h-11 cursor-pointer gap-2 rounded-xl bg-red-600 px-5 font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : previewAmount !== null ? (
                <HeartHandshake className="size-4" aria-hidden="true" />
              ) : (
                <ArrowRight className="size-4" aria-hidden="true" />
              )}
              {isSubmitting
                ? "Redirecting to Stripe..."
                : previewAmount !== null
                  ? `Give ${formatMajorFundingAmount(previewAmount)}`
                  : "Continue to Stripe"}
            </Button>
          </div>

          <p className="flex items-start justify-center gap-1.5 text-center text-[0.7rem] leading-relaxed text-muted-foreground">
            <LockKeyhole
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            Payment status is verified by our server before a contribution is
            counted or listed.
          </p>
        </form>
      </div>
    </Modal>
  )
}
