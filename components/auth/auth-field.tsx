"use client"

import * as React from "react"
import { Eye, EyeOff, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type AuthFieldProps = Omit<
  React.ComponentProps<"input">,
  "id" | "name" | "type"
> & {
  id: string
  name: string
  label: string
  icon: LucideIcon
  type?: "text" | "email" | "password"
  hint?: string
}

export function AuthField({
  id,
  name,
  label,
  icon: Icon,
  type = "text",
  hint,
  className,
  ...props
}: AuthFieldProps) {
  const [showPassword, setShowPassword] = React.useState(false)
  const isPassword = type === "password"
  const resolvedType = isPassword && showPassword ? "text" : type
  const hintId = hint ? `${id}-hint` : undefined

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {hint ? (
          <span id={hintId} className="text-xs text-muted-foreground">
            {hint}
          </span>
        ) : null}
      </div>

      <div className="relative">
        <input
          id={id}
          name={name}
          type={resolvedType}
          aria-describedby={hintId}
          className={cn(
            "peer h-11 w-full rounded-xl border border-border bg-background pl-10 text-sm text-foreground shadow-sm outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted-foreground/70 hover:border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-red-900/70",
            isPassword ? "pr-11" : "pr-3.5",
            className
          )}
          {...props}
        />
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors peer-focus:text-red-500"
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
    </div>
  )
}
