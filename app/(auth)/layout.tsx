import { Check, HeartPulse } from "lucide-react"

import { AuthTabs } from "@/components/auth/auth-tabs"

const benefits = [
  "Respond to requests in your community",
  "Connect with people who need help",
  "Keep every donation opportunity in one place",
] as const

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="relative isolate flex min-h-[calc(100svh-4.25rem)] items-center justify-center overflow-hidden px-4 py-10 sm:px-6 md:min-h-[calc(100svh-4.75rem)] lg:min-h-[calc(100svh-5.25rem)] lg:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-red-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(127,29,29,0.28),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/3 -z-10 size-72 rounded-full bg-rose-100/50 blur-3xl dark:bg-rose-900/20"
      />

      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_30px_80px_-40px_rgba(185,28,28,0.35)] lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-rose-600 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-rose-950/30 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]"
          />

          <div className="relative flex items-center gap-3">
            <BrandMark className="size-11 shrink-0" />
            <span className="flex flex-col">
              <span className="text-xl font-bold leading-none tracking-tight">
                LifeDrop
              </span>
              <span className="mt-1 text-[0.6rem] font-semibold uppercase leading-none tracking-[0.22em] text-red-100/80">
                Blood Donation
              </span>
            </span>
          </div>

          <div className="relative space-y-5 py-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-red-50 ring-1 ring-white/15">
              <HeartPulse className="size-3.5" aria-hidden="true" />
              Every drop counts
            </span>
            <h2 className="max-w-sm text-4xl font-bold leading-[1.1] tracking-tight text-balance">
              Your blood can be someone&apos;s second chance.
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-red-50/85">
              Join a community of donors ready to help when it matters most.
            </p>
          </div>

          <ul className="relative space-y-3 text-sm text-red-50/90">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20">
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </aside>

        <section className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-md">
            <AuthTabs />
            <div className="mt-7">{children}</div>
          </div>
        </section>
      </div>
    </main>
  )
}

function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect
        width="40"
        height="40"
        rx="12"
        fill="white"
        fillOpacity="0.16"
      />
      <rect
        x="0.5"
        y="0.5"
        width="39"
        height="39"
        rx="11.5"
        fill="none"
        stroke="white"
        strokeOpacity="0.28"
      />
      <path
        d="M20 7c0 0-8.25 9.03-8.25 14.5a8.25 8.25 0 1 0 16.5 0C28.25 16.03 20 7 20 7Z"
        fill="white"
      />
      <path
        d="M19.98 25.55l-.42-.38c-2.16-1.94-3.62-3.26-3.62-4.9a2.55 2.55 0 0 1 2.55-2.55c.55 0 1.08.23 1.49.62a2.1 2.1 0 0 1 1.49-.62 2.55 2.55 0 0 1 2.55 2.55c0 1.64-1.46 2.96-3.62 4.9l-.42.38Z"
        fill="#dc2626"
      />
    </svg>
  )
}
