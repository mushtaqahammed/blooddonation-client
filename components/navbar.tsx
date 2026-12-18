import Link from "next/link"
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type NavbarUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}

type NavbarProps = {
  /**
   * Static UI preview flag. No session or authentication data is read.
   * Set to `true` to preview the logged-in Navbar design.
   */
  isLoggedIn?: boolean
  /** Static placeholder user used by the logged-in design preview. */
  user?: NavbarUser
}

const DEFAULT_USER: NavbarUser = {
  name: "Donor Account",
  email: "donor@example.com",
  image: null,
}

function getDisplayName(user: NavbarUser) {
  return user.name?.trim() || user.email?.split("@")[0] || "Account"
}

export function Navbar({
  isLoggedIn = false,
  user = DEFAULT_USER,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-red-800 via-red-600 to-rose-500"
      />
      <div className="relative border-b border-border/70 bg-background/90 shadow-[0_10px_30px_-24px_rgba(185,28,28,0.45)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:h-[4.5rem] lg:h-20 lg:px-8">
          <Logo />

          <div className="hidden items-center md:flex">
            <nav
              aria-label="Main navigation"
              className="flex items-center gap-0.5 lg:gap-1"
            >
              <DesktopNavLink href="/donation-requests" label="Donation Requests" />
              {isLoggedIn ? (
                <DesktopNavLink href="/funding" label="Funding" />
              ) : null}
            </nav>

            <div className="ml-2 flex items-center gap-2 border-l border-border/70 pl-3 lg:ml-3 lg:pl-4">
              {isLoggedIn ? <UserMenu user={user} /> : <LoginLink />}
            </div>
          </div>

          <MobileMenu isLoggedIn={isLoggedIn} user={user} />
        </div>
      </div>
    </header>
  )
}

function Logo() {
  return (
    <Link
      href="/"
      aria-label="LifeDrop home"
      className="group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <LogoMark className="size-10 shrink-0 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 lg:size-11" />
      <span className="flex flex-col">
        <span className="text-[1.15rem] font-bold leading-none tracking-tight text-foreground lg:text-xl">
          Life<span className="text-red-600 dark:text-red-500">Drop</span>
        </span>
        <span className="mt-1 text-[0.55rem] font-semibold uppercase leading-none tracking-[0.22em] text-muted-foreground lg:text-[0.6rem]">
          Blood Donation
        </span>
      </span>
    </Link>
  )
}

function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient
          id="lifedrop-logo-gradient"
          x1="4"
          y1="2"
          x2="36"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fb7185" />
          <stop offset="0.45" stopColor="#dc2626" />
          <stop offset="1" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#lifedrop-logo-gradient)" />
      <rect
        x="0.5"
        y="0.5"
        width="39"
        height="39"
        rx="11.5"
        fill="none"
        stroke="white"
        strokeOpacity="0.16"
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

function DesktopNavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group relative inline-flex h-10 items-center rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-red-600 lg:px-4 dark:hover:text-red-400"
    >
      {label}
      <span
        aria-hidden="true"
        className="absolute inset-x-3 bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-red-600 transition-transform duration-300 group-hover:scale-x-100 lg:inset-x-4 dark:bg-red-500"
      />
    </Link>
  )
}

function LoginLink() {
  return (
    <Link
      href="/sign-in"
      className={cn(
        buttonVariants({ size: "lg" }),
        "h-10 gap-2 rounded-full bg-red-600 px-4 text-sm font-semibold text-white shadow-lg shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
      )}
    >
      <LogIn className="size-4" aria-hidden="true" />
      Login
    </Link>
  )
}

function UserMenu({ user }: { user: NavbarUser }) {
  const displayName = getDisplayName(user)

  return (
    <details className="group/user relative">
      <summary
        aria-label={`Account menu for ${displayName}`}
        className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-red-200 bg-red-50/80 p-1 pr-1.5 transition-all duration-200 hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden dark:border-red-900/60 dark:bg-red-950/30 dark:hover:border-red-900 dark:hover:bg-red-950/50"
      >
        <UserAvatar user={user} className="size-9" />
        <span className="hidden max-w-40 truncate text-sm font-semibold text-foreground lg:block">
          {displayName}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="hidden size-4 text-muted-foreground transition-transform duration-200 group-open/user:rotate-180 sm:block"
        />
      </summary>

      <div
        aria-label="Account menu"
        className="absolute right-0 top-[calc(100%+0.55rem)] z-50 w-64 rounded-2xl border border-border/80 bg-popover p-1.5 shadow-xl shadow-red-950/10 ring-1 ring-black/5 dark:ring-white/10"
      >
        <div className="flex items-center gap-3 rounded-xl bg-red-50/70 px-3 py-2.5 dark:bg-red-950/25">
          <UserAvatar user={user} className="size-9" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {displayName}
            </p>
            {user.email ? (
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            ) : null}
          </div>
        </div>

        <div className="my-1.5 h-px bg-border" />

        <Link
          href="/dashboard"
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:bg-red-50 focus-visible:text-red-700 dark:hover:bg-red-950/40 dark:hover:text-red-300 dark:focus-visible:bg-red-950/40 dark:focus-visible:text-red-300"
        >
          <LayoutDashboard className="size-4" aria-hidden="true" />
          Dashboard
        </Link>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-600 outline-none transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:bg-red-50 focus-visible:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300 dark:focus-visible:bg-red-950/40 dark:focus-visible:text-red-300"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Logout
        </button>
      </div>
    </details>
  )
}

function MobileMenu({
  isLoggedIn,
  user,
}: {
  isLoggedIn: boolean
  user: NavbarUser
}) {
  return (
    <details className="group/mobile md:hidden">
      <summary
        aria-label="Toggle navigation menu"
        className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-400"
      >
        <Menu
          className="size-5 group-open/mobile:hidden"
          aria-hidden="true"
        />
        <X
          className="hidden size-5 group-open/mobile:block"
          aria-hidden="true"
        />
      </summary>

      <div className="absolute inset-x-0 top-full z-50 border-t border-border/70 bg-background shadow-[0_24px_50px_-24px_rgba(185,28,28,0.55)]">
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="mx-auto max-h-[calc(100dvh-4.25rem)] max-w-7xl overflow-y-auto overscroll-contain px-4 pb-5 pt-4 sm:px-6 lg:px-8"
        >
        {isLoggedIn ? (
          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-red-50/70 p-3 dark:bg-red-950/25">
            <UserAvatar user={user} className="size-10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {getDisplayName(user)}
              </p>
              {user.email ? (
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="space-y-1">
          <MobileNavLink href="/donation-requests" label="Donation Requests" />
          {isLoggedIn ? (
            <>
              <MobileNavLink href="/funding" label="Funding" />
              <MobileNavLink
                href="/dashboard"
                label="Dashboard"
                icon={LayoutDashboard}
              />
            </>
          ) : null}
        </div>

        <div className="mt-3 border-t border-border/70 pt-3">
          {isLoggedIn ? (
            <button
              type="button"
              className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-[0.95rem] font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              <LogOut className="size-[1.15rem]" aria-hidden="true" />
              Logout
            </button>
          ) : (
            <Link
              href="/sign-in"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 w-full gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-md shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
              )}
            >
              <LogIn className="size-4" aria-hidden="true" />
              Login
            </Link>
          )}
        </div>
        </nav>
      </div>
    </details>
  )
}

function MobileNavLink({
  href,
  label,
  icon: Icon,
}: {
  href: string
  label: string
  icon?: LucideIcon
}) {
  return (
    <Link
      href={href}
      className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-foreground transition-colors hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/30 dark:hover:text-red-300"
    >
      {Icon ? (
        <Icon
          className="size-[1.15rem] text-muted-foreground"
          aria-hidden="true"
        />
      ) : (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-border"
        />
      )}
      {label}
    </Link>
  )
}

function UserAvatar({
  user,
  className,
}: {
  user: NavbarUser
  className?: string
}) {
  const image = user.image?.trim()

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static placeholder avatar can be any URL
      <img
        src={image}
        alt=""
        referrerPolicy="no-referrer"
        className={cn(
          "shrink-0 rounded-full object-cover ring-2 ring-white/80 dark:ring-red-950",
          className
        )}
      />
    )
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-red-500 to-red-700 text-white ring-2 ring-white/80 dark:ring-red-950",
        className
      )}
    >
      <UserRound className="size-1/2" aria-hidden="true" />
    </span>
  )
}
