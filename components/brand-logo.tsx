import Link from "next/link"

import { cn } from "@/lib/utils"

export function BrandLogo({
  className,
  markClassName,
  gradientId = "lifedrop-logo-gradient",
}: {
  className?: string
  markClassName?: string
  gradientId?: string
}) {
  return (
    <Link
      href="/"
      aria-label="LifeDrop home"
      className={cn(
        "group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <LogoMark
        gradientId={gradientId}
        className={cn(
          "size-10 shrink-0 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105",
          markClassName
        )}
      />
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

export function LogoMark({
  className,
  gradientId = "lifedrop-logo-gradient",
}: {
  className?: string
  gradientId?: string
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient
          id={gradientId}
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
      <rect width="40" height="40" rx="12" fill={`url(#${gradientId})`} />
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
