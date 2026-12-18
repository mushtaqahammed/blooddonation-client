"use client"

import * as React from "react"
import { ChevronDown, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type AuthSelectFieldProps = Omit<
  React.ComponentProps<"select">,
  "id" | "name"
> & {
  id: string
  name: string
  label: string
  icon: LucideIcon
  hint?: string
  options: readonly { value: string; label: string }[]
}

export function AuthSelectField({
  id,
  name,
  label,
  icon: Icon,
  hint,
  options,
  className,
  ...props
}: AuthSelectFieldProps) {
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
        <select
          id={id}
          name={name}
          aria-describedby={hintId}
          className={cn(
            "peer h-11 w-full cursor-pointer appearance-none rounded-xl border border-border bg-background pl-10 pr-10 text-sm text-foreground shadow-sm outline-none transition-[border-color,box-shadow] duration-200 hover:border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-red-900/70",
            className
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors peer-focus:text-red-500"
        />
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    </div>
  )
}
