import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Search,
  ShieldCheck,
  UserPlus,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const trustPoints = [
  "Free to join",
  "Verified requests",
  "Community powered",
] as const

const bloodGroupBadges = [
  { label: "A+", position: "left-0 top-6 sm:left-1 sm:top-8" },
  { label: "O-", position: "right-0 top-9 sm:right-1 sm:top-10" },
  { label: "B+", position: "bottom-6 left-3 sm:bottom-8 sm:left-4" },
  { label: "AB+", position: "bottom-8 right-2 sm:bottom-10 sm:right-3" },
] as const

export function HomeHero() {
  return (
    <section className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8 lg:py-24">
      <div className="min-w-0 max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <Droplets className="size-3.5" aria-hidden="true" />
          Every drop counts
        </span>

        <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
          Your blood can be someone&apos;s{" "}
          <span className="text-red-600 dark:text-red-500">
            second chance.
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Every donation is a chance to help a neighbor, a friend, or a
          stranger in need. Join LifeDrop as a donor or search active requests
          in your community and make every drop count.
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/sign-up"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 w-full justify-center gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-red-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 focus-visible:ring-red-500/40 sm:w-auto"
            )}
          >
            <UserPlus className="size-4" aria-hidden="true" />
            Join as a Donor
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link
            href="/donation-requests"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 w-full justify-center gap-2 rounded-full border-border bg-background/80 px-6 text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-500/40 sm:w-auto dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-300"
            )}
          >
            <Search className="size-4" aria-hidden="true" />
            Search Donors
          </Link>
        </div>

        <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground sm:text-sm">
          {trustPoints.map((point) => (
            <li key={point} className="inline-flex items-center gap-1.5">
              <CheckCircle2
                className="size-4 shrink-0 text-red-600 dark:text-red-500"
                aria-hidden="true"
              />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <HeroVisual />
    </section>
  )
}

function HeroVisual() {
  return (
    <div
      role="img"
      aria-label="Blood donation illustration with blood group badges. One donation can help save up to three lives."
      className="relative mx-auto w-full max-w-md lg:max-w-none"
    >
      <div className="pointer-events-none absolute -right-4 -top-6 -z-10 size-44 rounded-full bg-rose-100/70 blur-3xl dark:bg-rose-900/20" />
      <div className="pointer-events-none absolute -bottom-8 -left-6 -z-10 size-52 rounded-full bg-red-100/70 blur-3xl dark:bg-red-950/30" />

      <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card p-3 shadow-[0_30px_80px_-40px_rgba(185,28,28,0.4)] sm:p-4">
        <div className="relative overflow-hidden rounded-[1.55rem] bg-gradient-to-br from-red-700 via-red-600 to-rose-600 px-5 py-6 text-white sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 size-56 rounded-full bg-rose-950/25 blur-2xl" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]" />

          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-red-50 ring-1 ring-white/15 sm:text-[0.7rem]">
              <HeartPulse className="size-3.5" aria-hidden="true" />
              LifeDrop community
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[0.65rem] font-semibold text-red-50 ring-1 ring-white/15 sm:text-[0.7rem]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Verified requests
            </span>
          </div>

          <div className="relative mx-auto mt-5 flex size-52 items-center justify-center sm:mt-6 sm:size-64">
            <div className="absolute inset-0 rounded-full bg-white/10 ring-1 ring-white/15" />
            <div className="absolute inset-5 rounded-full bg-white/10 ring-1 ring-white/15" />
            <div className="absolute inset-10 rounded-full bg-white/10 ring-1 ring-white/15 sm:inset-12" />

            <DropletHeart className="relative size-20 drop-shadow-[0_12px_24px_rgba(127,29,29,0.35)] sm:size-28" />

            {bloodGroupBadges.map(({ label, position }) => (
              <span
                key={label}
                className={cn(
                  "absolute inline-flex size-8 items-center justify-center rounded-full bg-white text-[0.7rem] font-bold text-red-700 shadow-lg shadow-red-950/20 ring-2 ring-white/60 sm:size-9 sm:text-xs",
                  position
                )}
              >
                {label}
              </span>
            ))}
          </div>

          <p className="relative mt-5 text-center text-xs font-medium text-red-50/90 sm:text-sm">
            One donation can help save up to three lives.
          </p>
        </div>
      </div>
    </div>
  )
}

function DropletHeart({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M20 4c0 0-10.75 11.8-10.75 18.8a10.75 10.75 0 1 0 21.5 0C30.75 15.8 20 4 20 4Z"
        fill="white"
      />
      <path
        d="M19.98 26.6l-.63-.57c-3.24-2.91-5.43-4.89-5.43-7.35a3.83 3.83 0 0 1 3.83-3.83c.82 0 1.62.35 2.23.93a3.15 3.15 0 0 1 2.23-.93 3.83 3.83 0 0 1 3.83 3.83c0 2.46-2.19 4.44-5.43 7.35l-.63.57Z"
        fill="#dc2626"
      />
    </svg>
  )
}
