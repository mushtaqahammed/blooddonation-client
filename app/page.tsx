import { Suspense } from "react"
import {
  Droplets,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react"

import { ContactSection } from "@/components/contact-section"
import { HomeHero } from "@/components/home-hero"
import {
  UrgentRequestsSection,
  UrgentRequestsSkeleton,
} from "@/components/urgent-requests-section"

// The urgent requests section fetches live public request data on every visit.
export const dynamic = "force-dynamic"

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

      <HomeHero />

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

      <Suspense fallback={<UrgentRequestsSkeleton />}>
        <UrgentRequestsSection />
      </Suspense>

      <ContactSection />
    </main>
  )
}
