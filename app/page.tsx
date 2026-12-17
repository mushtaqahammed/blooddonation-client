import Link from "next/link"
import {
  ArrowRight,
  Droplets,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const highlights = [
  {
    icon: Droplets,
    title: "Respond to real needs",
    description:
      "Browse donation requests from your community and offer help where it matters most.",
  },
  {
    icon: ShieldCheck,
    title: "Clear and transparent",
    description:
      "Requests are organized in one place, so donors can act with confidence and clarity.",
  },
  {
    icon: HeartHandshake,
    title: "Built for community",
    description:
      "Connecting donors and recipients through one simple, focused platform.",
  },
] as const

export default function Page() {
  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-red-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(127,29,29,0.28),transparent_55%)]"
      />

      <section className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 py-16 sm:px-6 md:py-24 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <Droplets className="size-3.5" aria-hidden="true" />
          Every drop counts
        </span>

        <div className="max-w-3xl space-y-5">
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Give blood.{" "}
            <span className="text-red-600 dark:text-red-500">Give life.</span>
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            LifeDrop connects generous donors with people who need blood the
            most. Find a donation request near you and make a difference today.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/donation-requests"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-red-600/25 hover:bg-red-700 focus-visible:ring-red-500/40"
            )}
          >
            View donation requests
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="#how-it-works"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-full px-6 text-sm font-semibold"
            )}
          >
            How it works
          </Link>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-label="Why LifeDrop"
        className="mx-auto grid max-w-7xl gap-4 px-4 pb-20 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8"
      >
        {highlights.map(({ icon: Icon, title, description }) => (
          <article
            key={title}
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-colors hover:border-red-200 dark:hover:border-red-900/60"
          >
            <span className="mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </article>
        ))}
      </section>
    </main>
  )
}
