import { UserRound } from "lucide-react"

import { cn } from "@/lib/utils"

export type AvatarUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}

export function getDisplayName(user: AvatarUser) {
  return user.name?.trim() || user.email?.split("@")[0] || "Account"
}

function getInitials(user: AvatarUser) {
  const source = user.name?.trim() || user.email?.trim() || ""
  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

export function UserAvatar({
  user,
  className,
}: {
  user: AvatarUser
  className?: string
}) {
  const image = user.image?.trim()

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- profile image can be any URL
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

  const initials = getInitials(user)

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-red-500 to-red-700 text-sm font-semibold text-white ring-2 ring-white/80 dark:ring-red-950",
        className
      )}
    >
      {initials || <UserRound className="size-1/2" aria-hidden="true" />}
    </span>
  )
}
