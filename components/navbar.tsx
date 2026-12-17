"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const PRIMARY_LINKS = [
  { href: "/donation-requests", label: "Donation Requests" },
] as const

const SESSION_LINKS = [{ href: "/funding", label: "Funding" }] as const

type NavbarUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function getDisplayName(user: NavbarUser) {
  return user.name?.trim() || user.email?.split("@")[0] || "Account"
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user as NavbarUser | undefined
  const isAuthenticated = Boolean(user)

  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const [isSigningOut, setIsSigningOut] = React.useState(false)
  const mobileToggleRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (!mobileOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false)
        mobileToggleRef.current?.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)

    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [mobileOpen])

  React.useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)")
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpen(false)
      }
    }

    media.addEventListener("change", handleChange)

    return () => media.removeEventListener("change", handleChange)
  }, [])

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })

    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  async function handleSignOut() {
    if (isSigningOut) {
      return
    }

    setIsSigningOut(true)
    setMobileOpen(false)

    try {
      await authClient.signOut()
      router.push("/")
      router.refresh()
    } catch (error) {
      console.error("Unable to sign out.", error)
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-red-800 via-red-600 to-rose-500"
      />
      <div
        className={cn(
          "border-b bg-background/85 backdrop-blur-xl transition-[border-color,box-shadow] duration-300",
          scrolled
            ? "border-border/80 shadow-[0_14px_40px_-24px_rgba(185,28,28,0.65)]"
            : "border-border/60"
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:h-[4.5rem] lg:h-20 lg:px-8">
          <Logo />

          <div className="hidden items-center md:flex">
            <nav aria-label="Main navigation" className="flex items-center gap-0.5 lg:gap-1">
              {PRIMARY_LINKS.map((link) => (
                <DesktopNavLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  active={isActivePath(pathname, link.href)}
                />
              ))}

              {isAuthenticated &&
                SESSION_LINKS.map((link) => (
                  <DesktopNavLink
                    key={link.href}
                    href={link.href}
                    label={link.label}
                    active={isActivePath(pathname, link.href)}
                  />
                ))}
            </nav>

            <div className="ml-2 flex items-center gap-2 border-l border-border/70 pl-3 lg:ml-3 lg:pl-4">
              {isPending ? (
                <SessionSkeleton />
              ) : isAuthenticated && user ? (
                <UserMenu
                  user={user}
                  isSigningOut={isSigningOut}
                  onSignOut={handleSignOut}
                />
              ) : (
                <LoginLink />
              )}
            </div>
          </div>

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px md:hidden dark:hover:border-red-900/60 dark:hover:bg-red-950/30 dark:hover:text-red-400"
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <MobileMenu
          open={mobileOpen}
          pathname={pathname}
          isPending={isPending}
          isAuthenticated={isAuthenticated}
          user={user}
          isSigningOut={isSigningOut}
          onClose={() => setMobileOpen(false)}
          onSignOut={handleSignOut}
        />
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

function DesktopNavLink({
  href,
  label,
  active,
}: {
  href: string
  label: string
  active: boolean
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative inline-flex h-10 items-center rounded-full px-3 text-sm font-medium transition-colors lg:px-4",
        active
          ? "text-red-600 dark:text-red-400"
          : "text-muted-foreground hover:text-red-600 dark:hover:text-red-400"
      )}
    >
      {label}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-3 bottom-0.5 h-0.5 origin-left rounded-full bg-red-600 transition-transform duration-300 lg:inset-x-4 dark:bg-red-500",
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        )}
      />
    </Link>
  )
}

function LoginLink() {
  return (
    <Link
      href="/login"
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

function SessionSkeleton() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <span className="size-9 animate-pulse rounded-full bg-muted" />
      <span className="hidden h-3.5 w-16 animate-pulse rounded-full bg-muted lg:block" />
    </div>
  )
}

function UserMenu({
  user,
  isSigningOut,
  onSignOut,
}: {
  user: NavbarUser
  isSigningOut: boolean
  onSignOut: () => void
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)

  const displayName = getDisplayName(user)

  React.useEffect(() => {
    if (!open) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)

    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [open])

  function closeMenu({ restoreFocus = false } = {}) {
    setOpen(false)

    if (restoreFocus) {
      triggerRef.current?.focus()
    }
  }

  function getMenuItems() {
    return Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled])'
      ) ?? []
    )
  }

  function focusMenuItem(index: number) {
    const items = getMenuItems()

    if (items.length === 0) {
      return
    }

    const nextIndex = (index + items.length) % items.length
    items[nextIndex]?.focus()
  }

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return
    }

    event.preventDefault()
    setOpen(true)
    window.requestAnimationFrame(() => {
      focusMenuItem(event.key === "ArrowDown" ? 0 : -1)
    })
  }

  function handleMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = getMenuItems()
    const focusedIndex = items.indexOf(document.activeElement as HTMLElement)

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault()
        focusMenuItem(focusedIndex + 1)
        break
      case "ArrowUp":
        event.preventDefault()
        focusMenuItem(focusedIndex - 1)
        break
      case "Home":
        event.preventDefault()
        focusMenuItem(0)
        break
      case "End":
        event.preventDefault()
        focusMenuItem(items.length - 1)
        break
      case "Escape":
        event.preventDefault()
        closeMenu({ restoreFocus: true })
        break
      case "Tab":
        setOpen(false)
        break
    }
  }

  function handleSignOutClick() {
    closeMenu()
    onSignOut()
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="user-menu"
        aria-label={`Open account menu for ${displayName}`}
        onClick={() => setOpen((isOpen) => !isOpen)}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex items-center gap-2 rounded-full border border-transparent p-1 pr-1.5 transition-all duration-200 hover:border-red-200 hover:bg-red-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:border-red-900/60 dark:hover:bg-red-950/30",
          open &&
            "border-red-200 bg-red-50/80 dark:border-red-900/60 dark:bg-red-950/30"
        )}
      >
        <UserAvatar user={user} className="size-9" />
        <span className="hidden max-w-40 truncate text-sm font-semibold text-foreground lg:block">
          {displayName}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "hidden size-4 text-muted-foreground transition-transform duration-200 sm:block",
            open && "rotate-180"
          )}
        />
      </button>

      <div
        ref={menuRef}
        id="user-menu"
        role="menu"
        aria-label="Account menu"
        aria-orientation="vertical"
        inert={!open}
        onKeyDown={handleMenuKeyDown}
        className={cn(
          "absolute right-0 top-[calc(100%+0.55rem)] z-50 w-64 origin-top-right rounded-2xl border border-border/80 bg-popover p-1.5 shadow-xl shadow-red-950/10 ring-1 ring-black/5 transition duration-200 ease-out dark:ring-white/10",
          open
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1.5 scale-95 opacity-0"
        )}
      >
        <div
          role="presentation"
          className="flex items-center gap-3 rounded-xl bg-red-50/70 px-3 py-2.5 dark:bg-red-950/25"
        >
          <UserAvatar user={user} className="size-9" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {displayName}
            </p>
            {user.email ? (
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            ) : null}
          </div>
        </div>

        <div role="separator" className="my-1.5 h-px bg-border" />

        <Link
          role="menuitem"
          href="/dashboard"
          onClick={() => closeMenu()}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700 dark:hover:bg-red-950/40 dark:hover:text-red-300 dark:focus:bg-red-950/40 dark:focus:text-red-300"
        >
          <LayoutDashboard className="size-4" aria-hidden="true" />
          Dashboard
        </Link>

        <button
          type="button"
          role="menuitem"
          onClick={handleSignOutClick}
          disabled={isSigningOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 outline-none transition-colors hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700 disabled:pointer-events-none disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300 dark:focus:bg-red-950/40 dark:focus:text-red-300"
        >
          <LogOut className="size-4" aria-hidden="true" />
          {isSigningOut ? "Logging out…" : "Logout"}
        </button>
      </div>
    </div>
  )
}

function MobileMenu({
  open,
  pathname,
  isPending,
  isAuthenticated,
  user,
  isSigningOut,
  onClose,
  onSignOut,
}: {
  open: boolean
  pathname: string
  isPending: boolean
  isAuthenticated: boolean
  user?: NavbarUser
  isSigningOut: boolean
  onClose: () => void
  onSignOut: () => void
}) {
  return (
    <div className="md:hidden">
      <div
        id="mobile-navigation"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <nav
            aria-label="Mobile navigation"
            className="max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-border/70 px-4 pb-5 pt-4 sm:px-6"
          >
            {isAuthenticated && user ? (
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
              {PRIMARY_LINKS.map((link) => (
                <MobileNavLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  active={isActivePath(pathname, link.href)}
                  onNavigate={onClose}
                />
              ))}

              {isAuthenticated &&
                SESSION_LINKS.map((link) => (
                  <MobileNavLink
                    key={link.href}
                    href={link.href}
                    label={link.label}
                    active={isActivePath(pathname, link.href)}
                    onNavigate={onClose}
                  />
                ))}

              {isAuthenticated ? (
                <MobileNavLink
                  href="/dashboard"
                  label="Dashboard"
                  icon={LayoutDashboard}
                  active={isActivePath(pathname, "/dashboard")}
                  onNavigate={onClose}
                />
              ) : null}
            </div>

            <div className="mt-3 border-t border-border/70 pt-3">
              {isPending ? (
                <div
                  aria-hidden="true"
                  className="h-11 w-full animate-pulse rounded-xl bg-muted"
                />
              ) : isAuthenticated ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={isSigningOut}
                  className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[0.95rem] font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:pointer-events-none disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <LogOut className="size-[1.15rem]" aria-hidden="true" />
                  {isSigningOut ? "Logging out…" : "Logout"}
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={onClose}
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
      </div>
    </div>
  )
}

function MobileNavLink({
  href,
  label,
  active,
  onNavigate,
  icon: Icon,
}: {
  href: string
  label: string
  active: boolean
  onNavigate: () => void
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium transition-colors",
        active
          ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300"
          : "text-foreground hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/30 dark:hover:text-red-300"
      )}
    >
      {Icon ? (
        <Icon
          className={cn(
            "size-[1.15rem]",
            active ? "text-red-600 dark:text-red-400" : "text-muted-foreground"
          )}
          aria-hidden
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 rounded-full",
            active ? "bg-red-600" : "bg-border"
          )}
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
  const [failedImage, setFailedImage] = React.useState<string | null>(null)
  const showImage = Boolean(image) && failedImage !== image

  if (!showImage) {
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

  return (
    // eslint-disable-next-line @next/next/no-img-element -- avatar URLs come from the auth provider and can use any host
    <img
      src={image}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailedImage(image ?? null)}
      className={cn(
        "shrink-0 rounded-full object-cover ring-2 ring-white/80 dark:ring-red-950",
        className
      )}
    />
  )
}
