import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight, XCircle } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { requireSession } from "@/lib/auth-server"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Payment Cancelled | LifeDrop",
  description: "Your LifeDrop checkout was cancelled.",
}

export default async function PaymentCancelPage() {
  await requireSession("/payment/cancel")

  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-red-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(127,29,29,0.28),transparent_55%)]"
      />

      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 lg:py-20">
        <section className="rounded-[2rem] border border-border/70 bg-card p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
            <XCircle className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Payment cancelled
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Your checkout was cancelled and you have not been charged. You can
            return to the payment page whenever you are ready to try again.
          </p>

          <div className="mt-7 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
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
              href="/payment"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
              )}
            >
              Return to Payment
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
