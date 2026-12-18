"use client"

import {
  CheckCircle2,
  Droplets,
  HeartPulse,
  LockKeyhole,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react"

import { ROLE_LABELS, type UserRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

const roleOptions: {
  value: UserRole
  label: string
  description: string
  icon: LucideIcon
}[] = [
  {
    value: "donor",
    label: ROLE_LABELS.donor,
    description: "Manage donations",
    icon: Droplets,
  },
  {
    value: "volunteer",
    label: ROLE_LABELS.volunteer,
    description: "Coordinate requests",
    icon: HeartPulse,
  },
  {
    value: "admin",
    label: ROLE_LABELS.admin,
    description: "Oversee platform",
    icon: ShieldCheck,
  },
]

export function AuthRoleSelector({
  value,
  onChange,
  legend,
  hint,
  disabled = false,
  name = "role",
  lockedRoles,
  lockedDescription,
}: {
  value: UserRole
  onChange: (role: UserRole) => void
  legend: string
  hint?: string
  disabled?: boolean
  name?: string
  lockedRoles?: readonly UserRole[]
  lockedDescription?: string
}) {
  return (
    <fieldset disabled={disabled} className="space-y-2.5">
      <legend className="text-sm font-medium text-foreground">{legend}</legend>
      <div className="grid grid-cols-3 gap-2.5">
        {roleOptions.map((option) => {
          const Icon = option.icon
          const locked = lockedRoles?.includes(option.value) ?? false
          const selected = !locked && value === option.value

          return (
            <label
              key={option.value}
              title={
                locked
                  ? lockedDescription ??
                    "This role is not available for public registration."
                  : undefined
              }
              className={cn(
                "group relative flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition-all duration-200",
                locked
                  ? "cursor-not-allowed border-dashed border-border bg-muted/40 text-muted-foreground"
                  : "cursor-pointer focus-within:ring-2 focus-within:ring-red-500/40 focus-within:ring-offset-2 focus-within:ring-offset-card",
                !locked && selected
                  ? "border-red-500 bg-red-50 text-red-700 shadow-sm shadow-red-600/10 ring-2 ring-red-500/15 dark:border-red-500/70 dark:bg-red-950/40 dark:text-red-300"
                  : !locked
                    ? "border-border bg-background text-muted-foreground hover:border-red-300 hover:bg-red-50/40 hover:text-foreground dark:hover:border-red-900/70 dark:hover:bg-red-950/20"
                    : undefined,
                disabled && !locked && "cursor-not-allowed opacity-70"
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => {
                  if (!locked) {
                    onChange(option.value)
                  }
                }}
                disabled={disabled || locked}
                className="sr-only"
              />
              {locked ? (
                <LockKeyhole
                  className="absolute right-2 top-2 size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              ) : selected ? (
                <CheckCircle2
                  className="absolute right-2 top-2 size-4 text-red-600 dark:text-red-400"
                  aria-hidden="true"
                />
              ) : null}
              <span
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-xl transition-colors duration-200",
                  locked
                    ? "bg-muted/80 text-muted-foreground/70"
                    : selected
                      ? "bg-red-600 text-white shadow-sm shadow-red-600/25"
                      : "bg-muted text-muted-foreground group-hover:bg-red-100 group-hover:text-red-600 dark:group-hover:bg-red-950/60 dark:group-hover:text-red-300"
                )}
              >
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold leading-none sm:text-sm">
                {option.label}
              </span>
              <span className="hidden text-[0.65rem] leading-tight text-muted-foreground sm:block">
                {locked ? lockedDescription ?? "Not available" : option.description}
              </span>
            </label>
          )
        })}
      </div>
      {hint ? (
        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{hint}</span>
        </p>
      ) : null}
    </fieldset>
  )
}
