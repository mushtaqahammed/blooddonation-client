import Link from "next/link"
import {
  ChevronRight,
  Droplets,
  HeartPulse,
  LifeBuoy,
  Mail,
  MapPin,
} from "lucide-react"

import { BrandLogo } from "@/components/brand-logo"
import { CONTACT_INFO, getContactPhoneHref } from "@/lib/contact"
import { cn } from "@/lib/utils"

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Find Donors", href: "/find-donors" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Make a Payment", href: "/payment" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Sign In", href: "/sign-in" },
  { label: "Create Account", href: "/sign-up" },
] as const

const resourceLinks = [
  { label: "Find Blood Donors", href: "/find-donors" },
  { label: "Find Donation Requests", href: "/donation-requests" },
  { label: "Make a Payment", href: "/payment" },
  { label: "Become a Donor", href: "/sign-up" },
  { label: "Volunteer With Us", href: "/sign-up" },
  { label: "Funding & Contributions", href: "/funding" },
  { label: "Access Your Dashboard", href: "/dashboard" },
] as const

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    icon: FacebookIcon,
  },
  {
    label: "X (Twitter)",
    href: "https://x.com/",
    icon: XIcon,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: LinkedInIcon,
  },
] as const

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-border/70 bg-background">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-red-800 via-red-600 to-rose-500"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,var(--color-red-50),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(127,29,29,0.22),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-foreground opacity-[0.035] [background-image:radial-gradient(circle_at_1px_1px,currentColor_1px,transparent_0)] [background-size:22px_22px] dark:opacity-[0.06]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-4">
            <BrandLogo
              gradientId="lifedrop-footer-logo-gradient"
              markClassName="size-11"
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              LifeDrop connects generous blood donors with people who need
              blood most. Find a donation request near you and make a
              difference in your community today.
            </p>

            <p className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              <Droplets
                className="size-3.5 text-red-600 dark:text-red-500"
                aria-hidden="true"
              />
              Every drop counts
            </p>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Follow LifeDrop
              </p>
              <ul className="mt-3 flex flex-wrap items-center gap-2">
                {socialLinks.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`LifeDrop on ${label} (opens in a new tab)`}
                      title={label}
                      className="inline-flex size-10 items-center justify-center rounded-xl border border-border/70 bg-background/80 text-muted-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <FooterLinkColumn
            title="Quick Links"
            links={quickLinks}
            className="lg:col-span-2"
          />

          <FooterLinkColumn
            title="Useful Resources"
            links={resourceLinks}
            className="lg:col-span-3"
          />

          <div className="min-w-0 lg:col-span-3">
            <FooterHeading>Contact &amp; Support</FooterHeading>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Questions about donating, requesting blood, or volunteering? Our
              team is here to help.
            </p>

            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="group inline-flex items-center gap-2.5 font-medium text-foreground transition-colors hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:text-red-400"
                >
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors group-hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:group-hover:bg-red-950/50">
                    <Mail className="size-4" aria-hidden="true" />
                  </span>
                  <span className="break-all">{CONTACT_INFO.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-muted-foreground">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <span className="pt-1.5">
                  Serving communities across Bangladesh
                </span>
              </li>
            </ul>

            <div className="mt-5 rounded-2xl border border-red-100 bg-red-50/70 p-4 dark:border-red-900/50 dark:bg-red-950/25">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-700 dark:text-red-300">
                <HeartPulse className="size-4" aria-hidden="true" />
                In an emergency
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Call{" "}
                <a
                  href={getContactPhoneHref()}
                  className="font-semibold text-red-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-400"
                >
                  {CONTACT_INFO.phone}
                </a>{" "}
                or visit your nearest hospital immediately.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground sm:text-sm">
            &copy; {year} LifeDrop. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
            <LifeBuoy
              className="size-4 shrink-0 text-red-600 dark:text-red-500"
              aria-hidden="true"
            />
            Built for communities across Bangladesh
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
      {children}
      <span
        aria-hidden="true"
        className="mt-3 block h-0.5 w-8 rounded-full bg-gradient-to-r from-red-600 to-rose-400"
      />
    </h2>
  )
}

function FooterLinkColumn({
  title,
  links,
  className,
}: {
  title: string
  links: readonly { label: string; href: string }[]
  className?: string
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <FooterHeading>{title}</FooterHeading>
      <ul className="mt-5 space-y-1">
        {links.map(({ label, href }) => (
          <li key={label}>
            <FooterLink href={href} label={label} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 rounded-md py-1.5 text-sm text-muted-foreground transition-colors hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:text-red-400"
    >
      <ChevronRight
        className="size-3.5 shrink-0 text-muted-foreground/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-red-500"
        aria-hidden="true"
      />
      {label}
    </Link>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644z" />
    </svg>
  )
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
    </svg>
  )
}
