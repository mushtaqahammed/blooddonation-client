"use client"

import * as React from "react"
import { Ban, CheckCircle2, Search, ShieldCheck, Users } from "lucide-react"

import { UserAvatar } from "@/components/user-avatar"
import {
  AccountStatusBadge,
  BloodGroupBadge,
  EmptyState,
  ErrorBanner,
  LoadingTable,
  inputClassName,
  selectClassName,
} from "@/components/dashboard/ui"
import {
  ROLE_LABELS,
  USER_ROLES,
  USER_STATUSES,
  type UserRole,
  type UserStatus,
} from "@/lib/roles"
import { apiFetch } from "@/lib/api-client"
import type { ManagedUser } from "@/lib/api-types"
import { getDistrictName, getUpazilaName } from "@/lib/locations"
import { cn } from "@/lib/utils"

function formatJoinedDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime()) || date.getTime() === 0) {
    return "—"
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date)
}

export function UsersManager({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = React.useState<ManagedUser[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [actionError, setActionError] = React.useState<string | null>(null)
  const [filters, setFilters] = React.useState({
    search: "",
    role: "",
    status: "",
  })
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [reloadToken, setReloadToken] = React.useState(0)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim())
    }, 250)

    return () => window.clearTimeout(timer)
  }, [filters.search])

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadUsers() {
      setIsLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams()

        if (filters.role) {
          params.set("role", filters.role)
        }

        if (filters.status) {
          params.set("status", filters.status)
        }

        if (debouncedSearch) {
          params.set("search", debouncedSearch)
        }

        const query = params.toString()
        const response = await apiFetch(`/api/users${query ? `?${query}` : ""}`, {
          signal: controller.signal,
          cache: "no-store",
        })
        const payload = (await response.json().catch(() => null)) as
          | { users?: ManagedUser[]; error?: string }
          | null

        if (!response.ok) {
          throw new Error(payload?.error ?? "Unable to load users.")
        }

        setUsers(payload?.users ?? [])
      } catch (loadError) {
        if (controller.signal.aborted) {
          return
        }
        setError(
          loadError instanceof Error ? loadError.message : "Unable to load users."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadUsers()

    return () => controller.abort()
  }, [filters.role, filters.status, debouncedSearch, reloadToken])

  async function updateUser(
    target: ManagedUser,
    changes: { role?: UserRole; status?: UserStatus }
  ) {
    if (busyId) {
      return
    }

    setActionError(null)
    setBusyId(target.id)

    try {
      const response = await apiFetch(`/api/users/${target.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      })
      const payload = (await response.json().catch(() => null)) as
        | { user?: ManagedUser; error?: string }
        | null

      if (!response.ok || !payload?.user) {
        throw new Error(payload?.error ?? "Unable to update the user.")
      }

      const updated = payload.user
      setUsers((current) =>
        current.map((user) => (user.id === updated.id ? updated : user))
      )
    } catch (updateError) {
      setActionError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update the user."
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      {actionError ? (
        <ErrorBanner
          message={actionError}
          onRetry={() => setActionError(null)}
        />
      ) : null}

      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search users"
            value={filters.search}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                search: event.target.value,
              }))
            }
            placeholder="Search by name or email..."
            className={cn(inputClassName, "pl-9")}
          />
        </div>

        <select
          aria-label="Filter by role"
          value={filters.role}
          onChange={(event) =>
            setFilters((current) => ({ ...current, role: event.target.value }))
          }
          className={cn(selectClassName, "sm:w-40")}
        >
          <option value="">All roles</option>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by account status"
          value={filters.status}
          onChange={(event) =>
            setFilters((current) => ({ ...current, status: event.target.value }))
          }
          className={cn(selectClassName, "sm:w-40")}
        >
          <option value="">All statuses</option>
          {USER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === "active" ? "Active" : "Blocked"}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <ErrorBanner
          message={error}
          onRetry={() => setReloadToken((token) => token + 1)}
        />
      ) : isLoading && users.length === 0 ? (
        <LoadingTable rows={6} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try adjusting your search or filters to find a user."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border/70 bg-muted/35 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Blood group</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {users.map((user) => {
                  const isSelf = user.id === currentUserId
                  const isBusy = busyId === user.id

                  return (
                    <tr
                      key={user.id}
                      className="align-middle transition-colors hover:bg-muted/20"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} className="size-9 text-xs" />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate font-semibold text-foreground">
                              {user.name}
                              {isSelf ? (
                                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">
                                  You
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Role for ${user.name}`}
                          value={user.role === "unknown" ? "" : user.role}
                          onChange={(event) =>
                            updateUser(user, {
                              role: event.target.value as UserRole,
                            })
                          }
                          disabled={isSelf || isBusy}
                          className="h-9 cursor-pointer rounded-lg border border-input bg-background px-2.5 text-xs font-semibold text-foreground outline-none focus-visible:border-red-400 focus-visible:ring-2 focus-visible:ring-red-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/30"
                        >
                          {user.role === "unknown" ? (
                            <option value="">Unknown</option>
                          ) : null}
                          {USER_ROLES.map((role) => (
                            <option key={role} value={role}>
                              {ROLE_LABELS[role]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-2">
                          <AccountStatusBadge status={user.status} />
                          <button
                            type="button"
                            onClick={() =>
                              updateUser(user, {
                                status:
                                  user.status === "active" ? "blocked" : "active",
                              })
                            }
                            disabled={isSelf || isBusy}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60",
                              user.status === "active"
                                ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                            )}
                          >
                            {user.status === "active" ? (
                              <>
                                <Ban className="size-3.5" aria-hidden="true" />
                                Block
                              </>
                            ) : (
                              <>
                                <CheckCircle2
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Unblock
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {user.bloodGroup ? (
                          <BloodGroupBadge group={user.bloodGroup} />
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs leading-relaxed text-muted-foreground">
                        {user.district || user.upazila ? (
                          <>
                            <p className="font-medium text-foreground">
                              {user.upazila
                                ? getUpazilaName(user.upazila)
                                : "—"}
                            </p>
                            <p>
                              {user.district
                                ? getDistrictName(user.district)
                                : ""}
                            </p>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <ShieldCheck
                            className="size-3.5 text-muted-foreground/70"
                            aria-hidden="true"
                          />
                          {formatJoinedDate(user.createdAt)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {isLoading ? (
            <p className="border-t border-border/60 px-5 py-2.5 text-xs text-muted-foreground">
              Updating results...
            </p>
          ) : null}
        </div>
      )}
    </div>
  )
}
