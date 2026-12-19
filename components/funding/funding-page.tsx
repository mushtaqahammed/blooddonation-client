"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HandCoins,
  HeartHandshake,
  LayoutDashboard,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react"

import { GiveFundModal } from "@/components/funding/give-fund-modal"
import { ErrorBanner, LoadingTable, EmptyState } from "@/components/dashboard/ui"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import {
  FUNDING_PAGE_SIZE,
  formatFundingAmount,
  formatFundingDate,
  type FundingPagination,
  type FundingSummary,
  type FundingTransaction,
  type FundingTransactionsPayload,
} from "@/lib/funding"
import { formatCurrency } from "@/lib/donation-types"
import { cn } from "@/lib/utils"

type PaymentNotice = "success" | "cancelled" | null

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

function getDonorInitial(name: string) {
  const trimmed = name.trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : "L"
}

export function FundingPage({
  dashboardHref,
  initialPaymentNotice,
}: {
  dashboardHref: string
  initialPaymentNotice: PaymentNotice
}) {
  const router = useRouter()
  const [transactions, setTransactions] = React.useState<FundingTransaction[]>(
    []
  )
  const [pagination, setPagination] = React.useState<FundingPagination>({
    page: 1,
    limit: FUNDING_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  })
  const [summary, setSummary] = React.useState<FundingSummary | null>(null)
  const [page, setPage] = React.useState(1)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadToken, setReloadToken] = React.useState(0)
  const [isGiveFundOpen, setIsGiveFundOpen] = React.useState(false)
  const [paymentNotice, setPaymentNotice] =
    React.useState<PaymentNotice>(initialPaymentNotice)

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadTransactions() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await apiFetch(
          `/api/funding/transactions?page=${page}&limit=${FUNDING_PAGE_SIZE}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        )
        const payload = (await response.json().catch(() => null)) as
          | (FundingTransactionsPayload & { error?: string })
          | null

        if (response.status === 401) {
          router.push(`/sign-in?redirect=${encodeURIComponent("/funding")}`)
          router.refresh()
          return
        }

        if (!response.ok) {
          throw new Error(
            getErrorMessage(payload, "Unable to load funding transactions.")
          )
        }

        if (
          !payload ||
          !Array.isArray(payload.transactions) ||
          !payload.pagination ||
          !payload.summary
        ) {
          throw new Error(
            "Unable to load funding transactions. Please try again."
          )
        }

        const nextPagination = payload.pagination

        if (nextPagination.totalPages === 0 && page !== 1) {
          setPage(1)
          return
        }

        if (
          nextPagination.totalPages > 0 &&
          page > nextPagination.totalPages
        ) {
          setPage(nextPagination.totalPages)
          return
        }

        setTransactions(payload.transactions)
        setPagination(nextPagination)
        setSummary(payload.summary)
      } catch (loadError) {
        if (controller.signal.aborted) {
          return
        }

        setTransactions([])
        setPagination({
          page,
          limit: FUNDING_PAGE_SIZE,
          total: 0,
          totalPages: 0,
        })
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load funding transactions."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadTransactions()

    return () => controller.abort()
  }, [page, reloadToken, router])

  function dismissPaymentNotice() {
    setPaymentNotice(null)

    if (
      typeof window !== "undefined" &&
      window.location.search.includes("payment=")
    ) {
      window.history.replaceState(null, "", "/funding")
    }
  }

  const rangeStart =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1
  const rangeEnd = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  )

  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-red-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(127,29,29,0.28),transparent_55%)]"
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {paymentNotice ? (
          <div
            role="status"
            className={cn(
              "mb-6 flex items-start gap-3 rounded-2xl border p-4 text-sm shadow-sm",
              paymentNotice === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
            )}
          >
            {paymentNotice === "success" ? (
              <CheckCircle2
                className="mt-0.5 size-5 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <HandCoins
                className="mt-0.5 size-5 shrink-0"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {paymentNotice === "success"
                  ? "Thank you for funding LifeDrop!"
                  : "Funding checkout cancelled"}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed opacity-90 sm:text-sm">
                {paymentNotice === "success"
                  ? "Your contribution was verified successfully and is included in the funding total and table below."
                  : "Your checkout was cancelled before payment. You have not been charged."}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissPaymentNotice}
              aria-label="Dismiss payment notice"
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current dark:hover:bg-white/10"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <section className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card p-6 shadow-sm sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                <HeartHandshake className="size-3.5" aria-hidden="true" />
                LifeDrop Funding
              </span>

              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-balance text-foreground sm:text-4xl">
                Help keep lifesaving connections alive
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Your one-time contribution supports LifeDrop&apos;s mission of
                connecting blood donors with people who need them. Give any
                amount securely through Stripe and see every verified
                contribution in the table below.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setIsGiveFundOpen(true)}
                  className="group h-12 cursor-pointer gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-red-600/25 hover:-translate-y-0.5 hover:bg-red-700 focus-visible:ring-red-500/40"
                >
                  <HeartHandshake className="size-4.5" aria-hidden="true" />
                  Give Fund
                  <ArrowRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Button>
                <Link
                  href={dashboardHref}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-12 gap-2 rounded-full px-6 text-sm font-semibold hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-500/40 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                  )}
                >
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  Dashboard
                </Link>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck
                    className="size-3.5 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  Secure Stripe checkout
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck
                    className="size-3.5 text-red-600 dark:text-red-400"
                    aria-hidden="true"
                  />
                  Only verified successful gifts are listed
                </span>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-700 via-red-600 to-rose-600 p-6 text-white shadow-[0_30px_80px_-40px_rgba(185,28,28,0.6)] sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-white/10 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-rose-950/25 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]"
              />

              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-wider text-red-50/80">
                  Total verified funding
                </p>
                {isLoading && !summary ? (
                  <div
                    aria-hidden="true"
                    className="mt-2 h-10 w-44 animate-pulse rounded-xl bg-white/15"
                  />
                ) : (
                  <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                    {summary ? formatCurrency(summary.totalFunding) : "—"}
                  </p>
                )}
                <p className="mt-1.5 text-xs leading-relaxed text-red-50/80">
                  Verified online gifts plus confirmed funding records
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5">
                  <div className="rounded-2xl bg-red-950/20 p-3.5 ring-1 ring-white/10">
                    <dt className="text-[0.7rem] font-medium uppercase tracking-wider text-red-50/75">
                      Verified online gifts
                    </dt>
                    <dd className="mt-1.5 text-xl font-bold tabular-nums">
                      {summary ? summary.verifiedOnlineTransactions : "—"}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-red-950/20 p-3.5 ring-1 ring-white/10">
                    <dt className="text-[0.7rem] font-medium uppercase tracking-wider text-red-50/75">
                      Online total
                    </dt>
                    <dd className="mt-1.5 text-xl font-bold tabular-nums">
                      {summary
                        ? formatCurrency(summary.verifiedOnlineFunding)
                        : "—"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section
          id="funding-table"
          aria-label="Successful funding transactions"
          className="mt-8 overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-sm"
        >
          <div className="flex flex-col gap-4 border-b border-border/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                <ReceiptText className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  Successful funding
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Latest verified contributions from the LifeDrop community.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReloadToken((token) => token + 1)}
              disabled={isLoading}
              className="inline-flex h-9 w-fit cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
            >
              <RefreshCw
                className={cn("size-3.5", isLoading && "animate-spin")}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>

          <div className="p-5 sm:p-6">
            {error ? (
              <ErrorBanner
                message={error}
                onRetry={() => setReloadToken((token) => token + 1)}
              />
            ) : isLoading && transactions.length === 0 ? (
              <LoadingTable rows={5} />
            ) : transactions.length === 0 ? (
              <EmptyState
                icon={HandCoins}
                title="No verified funding yet"
                description="Verified successful contributions will appear here, newest first. Be the first to support LifeDrop."
                action={
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => setIsGiveFundOpen(true)}
                    className="h-10 cursor-pointer gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
                  >
                    <HeartHandshake className="size-4" aria-hidden="true" />
                    Give Fund
                  </Button>
                }
              />
            ) : (
              <>
                <div className="hidden overflow-hidden rounded-2xl border border-border/70 md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                      <caption className="sr-only">
                        Verified successful funding contributions, newest first
                      </caption>
                      <thead>
                        <tr className="border-b border-border/70 bg-muted/35 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          <th scope="col" className="px-5 py-3.5">
                            Donor Name
                          </th>
                          <th scope="col" className="px-5 py-3.5 text-right">
                            Fund Amount
                          </th>
                          <th scope="col" className="px-5 py-3.5">
                            Funding Date
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {transactions.map((transaction) => (
                          <tr
                            key={transaction.id}
                            className="align-middle transition-colors hover:bg-muted/20"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-600 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60"
                                >
                                  {getDonorInitial(transaction.donorName)}
                                </span>
                                <span className="font-semibold text-foreground">
                                  {transaction.donorName}
                                </span>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                              {formatFundingAmount(
                                transaction.amount,
                                transaction.currency
                              )}
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-sm text-muted-foreground">
                              {formatFundingDate(transaction.fundingDate)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-3 md:hidden">
                  {transactions.map((transaction) => (
                    <article
                      key={transaction.id}
                      className="rounded-2xl border border-border/70 bg-background/60 p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-600 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60"
                          >
                            {getDonorInitial(transaction.donorName)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[0.7rem] font-medium uppercase tracking-wider text-muted-foreground">
                              Donor Name
                            </p>
                            <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                              {transaction.donorName}
                            </p>
                          </div>
                        </div>
                        <p className="shrink-0 text-right text-sm font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                          {formatFundingAmount(
                            transaction.amount,
                            transaction.currency
                          )}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs">
                        <span className="text-muted-foreground">
                          Funding Date
                        </span>
                        <span className="font-medium text-foreground">
                          {formatFundingDate(transaction.fundingDate)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>

                {isLoading ? (
                  <p
                    role="status"
                    className="mt-3 text-xs text-muted-foreground"
                  >
                    Updating results...
                  </p>
                ) : null}

                {pagination.total > 0 ? (
                  <div className="mt-5 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted-foreground">
                      Showing{" "}
                      <span className="font-semibold text-foreground tabular-nums">
                        {rangeStart}
                      </span>
                      –
                      <span className="font-semibold text-foreground tabular-nums">
                        {rangeEnd}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-foreground tabular-nums">
                        {pagination.total}
                      </span>{" "}
                      verified{" "}
                      {pagination.total === 1
                        ? "contribution"
                        : "contributions"}
                    </p>

                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setPage(Math.max(1, pagination.page - 1))
                        }
                        disabled={isLoading || pagination.page <= 1}
                        className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                      >
                        <ChevronLeft className="size-3.5" aria-hidden="true" />
                        Previous
                      </button>
                      <span className="px-1 text-xs font-medium text-muted-foreground tabular-nums">
                        Page {pagination.page} of{" "}
                        {Math.max(1, pagination.totalPages)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPage(
                            Math.min(
                              Math.max(1, pagination.totalPages),
                              pagination.page + 1
                            )
                          )
                        }
                        disabled={
                          isLoading ||
                          pagination.page >= pagination.totalPages
                        }
                        className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
                      >
                        Next
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </section>
      </div>

      {isGiveFundOpen ? (
        <GiveFundModal onClose={() => setIsGiveFundOpen(false)} />
      ) : null}
    </main>
  )
}
