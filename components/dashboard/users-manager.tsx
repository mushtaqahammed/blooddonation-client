"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Ban,
  CheckCircle2,
  EllipsisVertical,
  LoaderCircle,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react"

import { getDisplayName, UserAvatar } from "@/components/user-avatar"
import { FeedbackToast, type FeedbackMessage } from "@/components/dashboard/feedback-toast"
import { Modal } from "@/components/dashboard/modal"
import {
  AccountStatusBadge,
  EmptyState,
  ErrorBanner,
  LoadingTable,
  RoleBadge,
  inputClassName,
  selectClassName,
} from "@/components/dashboard/ui"
import {
  ROLE_LABELS,
  USER_ROLES,
  type UserRole,
  type UserStatus,
} from "@/lib/roles"
import { apiFetch } from "@/lib/api-client"
import type { ManagedUser, UserPagination } from "@/lib/api-types"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 8

type PendingAction =
  | { type: "block"; user: ManagedUser }
  | { type: "make-admin"; user: ManagedUser }

const menuItemClassName =
  "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"

function UserRoleBadge({ role }: { role: ManagedUser["role"] }) {
  if (role === "unknown") {
    return (
      <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Unknown
      </span>
    )
  }

  return <RoleBadge role={role} />
}

export function UsersManager({ currentUserId }: { currentUserId: string }) {
  const router = useRouter()
  const [users, setUsers] = React.useState<ManagedUser[]>([])
  const [pagination, setPagination] = React.useState<UserPagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  })
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState<FeedbackMessage | null>(null)
  const [filters, setFilters] = React.useState({
    search: "",
    role: "",
    status: "",
  })
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [reloadToken, setReloadToken] = React.useState(0)
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [pendingAction, setPendingAction] = React.useState<PendingAction | null>(
    null
  )
  const [menu, setMenu] = React.useState<{
    userId: string
    top: number
    left: number
  } | null>(null)
  const menuRef = React.useRef<HTMLDivElement | null>(null)

  const dismissFeedback = React.useCallback(() => setFeedback(null), [])

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim())
    }, 250)

    return () => window.clearTimeout(timer)
  }, [filters.search])

  React.useEffect(() => {
    if (!menu) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement | null

      if (!target) {
        setMenu(null)
        return
      }

      if (target.closest("[data-user-actions-menu]")) {
        return
      }

      if (
        target.closest(
          `[data-user-actions-trigger="${menu?.userId ?? ""}"]`
        )
      ) {
        return
      }

      setMenu(null)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenu(null)
      }
    }

    function closeMenu() {
      setMenu(null)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    window.addEventListener("resize", closeMenu)
    window.addEventListener("scroll", closeMenu, true)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("resize", closeMenu)
      window.removeEventListener("scroll", closeMenu, true)
    }
  }, [menu])

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadUsers() {
      setIsLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        })

        if (filters.role) {
          params.set("role", filters.role)
        }

        if (filters.status) {
          params.set("status", filters.status)
        }

        if (debouncedSearch) {
          params.set("search", debouncedSearch)
        }

        const response = await apiFetch(`/api/users?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        })
        const payload = (await response.json().catch(() => null)) as
          | {
              users?: ManagedUser[]
              pagination?: UserPagination
              error?: string
            }
          | null

        if (!response.ok) {
          throw new Error(payload?.error ?? "Unable to load users.")
        }

        const nextUsers = payload?.users ?? []
        const nextPagination = payload?.pagination ?? {
          page,
          limit: PAGE_SIZE,
          total: nextUsers.length,
          totalPages: nextUsers.length > 0 ? 1 : 0,
        }

        setUsers(nextUsers)
        setPagination(nextPagination)

        if (nextPagination.totalPages === 0 && page !== 1) {
          setPage(1)
        } else if (
          nextPagination.totalPages > 0 &&
          page > nextPagination.totalPages
        ) {
          setPage(nextPagination.totalPages)
        }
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
  }, [filters.role, filters.status, debouncedSearch, page, reloadToken])

  function openMenuFor(
    user: ManagedUser,
    event: React.MouseEvent<HTMLButtonElement>
  ) {
    if (menu?.userId === user.id) {
      setMenu(null)
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    const menuWidth = 224
    const menuHeight = 220
    let top = rect.bottom + 6

    if (top + menuHeight > window.innerHeight - 8) {
      top = Math.max(8, rect.top - menuHeight - 6)
    }

    const left = Math.max(
      8,
      Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)
    )

    setMenu({ userId: user.id, top, left })
  }

  async function updateUser(
    target: ManagedUser,
    changes: { role?: UserRole; status?: UserStatus },
    successMessage: string
  ) {
    if (busyId) {
      return false
    }

    setFeedback(null)
    setBusyId(target.id)
    setMenu(null)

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
      setFeedback({ tone: "success", message: successMessage })
      setReloadToken((token) => token + 1)
      router.refresh()
      return true
    } catch (updateError) {
      setFeedback({
        tone: "error",
        message:
          updateError instanceof Error
            ? updateError.message
            : "Unable to update the user.",
      })
      return false
    } finally {
      setBusyId(null)
    }
  }

  async function confirmPendingAction() {
    if (!pendingAction) {
      return
    }

    const { user, type } = pendingAction
    const displayName = getDisplayName(user)

    if (type === "block") {
      const succeeded = await updateUser(
        user,
        { status: "blocked" },
        `${displayName} has been blocked.`
      )

      if (succeeded) {
        setPendingAction(null)
      }
      return
    }

    const succeeded = await updateUser(
      user,
      { role: "admin" },
      `${displayName} is now an admin.`
    )

    if (succeeded) {
      setPendingAction(null)
    }
  }

  function renderMenuTrigger(user: ManagedUser) {
    const isBusy = busyId === user.id

    return (
      <button
        type="button"
        data-user-actions-trigger={user.id}
        aria-label={`Actions for ${getDisplayName(user)}`}
        aria-haspopup="menu"
        aria-expanded={menu?.userId === user.id}
        onClick={(event) => openMenuFor(user, event)}
        disabled={isBusy}
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isBusy ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <EllipsisVertical className="size-4" aria-hidden="true" />
        )}
      </button>
    )
  }

  const menuUser = menu
    ? users.find((user) => user.id === menu.userId) ?? null
    : null
  const totalPages = Math.max(1, pagination.totalPages)
  const rangeStart =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1
  const rangeEnd = Math.min(pagination.page * pagination.limit, pagination.total)
  const hasFilters = Boolean(
    filters.status || filters.role || debouncedSearch
  )

  return (
    <div className="space-y-4">
      <FeedbackToast feedback={feedback} onDismiss={dismissFeedback} />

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
            onChange={(event) => {
              setPage(1)
              setFilters((current) => ({
                ...current,
                search: event.target.value,
              }))
            }}
            placeholder="Search by name or email..."
            className={cn(inputClassName, "pl-9")}
          />
        </div>

        <select
          aria-label="Filter by role"
          value={filters.role}
          onChange={(event) => {
            setPage(1)
            setFilters((current) => ({ ...current, role: event.target.value }))
          }}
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
          onChange={(event) => {
            setPage(1)
            setFilters((current) => ({
              ...current,
              status: event.target.value,
            }))
          }}
          className={cn(selectClassName, "sm:w-40")}
        >
          <option value="">All Users</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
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
          title={hasFilters ? "No users match your search" : "No users yet"}
          description={
            hasFilters
              ? "Try adjusting your search, role, or status filters to find the user you are looking for."
              : "Registered users will appear here once accounts are created."
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/70 bg-muted/35 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="w-20 px-5 py-3.5">Avatar</th>
                    <th className="px-5 py-3.5">User Name</th>
                    <th className="px-5 py-3.5">User Email</th>
                    <th className="px-5 py-3.5">User Role</th>
                    <th className="px-5 py-3.5">User Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {users.map((user) => {
                    const isSelf = user.id === currentUserId

                    return (
                      <tr
                        key={user.id}
                        className="align-middle transition-colors hover:bg-muted/20"
                      >
                        <td className="px-5 py-4">
                          <UserAvatar user={user} className="size-10 text-xs" />
                        </td>
                        <td className="px-5 py-4">
                          <p className="flex items-center gap-1.5 font-semibold text-foreground">
                            <span className="truncate">
                              {getDisplayName(user)}
                            </span>
                            {isSelf ? (
                              <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">
                                You
                              </span>
                            ) : null}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs text-muted-foreground">
                          <span className="break-all">{user.email}</span>
                        </td>
                        <td className="px-5 py-4">
                          <UserRoleBadge role={user.role} />
                        </td>
                        <td className="px-5 py-4">
                          <AccountStatusBadge status={user.status} />
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex justify-end">
                            {renderMenuTrigger(user)}
                          </div>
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

          <div className="space-y-3 lg:hidden">
            {users.map((user) => {
              const isSelf = user.id === currentUserId

              return (
                <article
                  key={user.id}
                  className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar user={user} className="size-10 text-xs" />
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                          {getDisplayName(user)}
                          {isSelf ? (
                            <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[0.65rem] font-semibold text-muted-foreground">
                              You
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 break-all text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0">{renderMenuTrigger(user)}</div>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-muted/30 p-3 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Role</dt>
                      <dd className="mt-1">
                        <UserRoleBadge role={user.role} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Status</dt>
                      <dd className="mt-1">
                        <AccountStatusBadge status={user.status} />
                      </dd>
                    </div>
                  </dl>
                </article>
              )
            })}
            {isLoading ? (
              <p className="text-xs text-muted-foreground">Updating results...</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {rangeStart}–{rangeEnd}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {pagination.total}
              </span>{" "}
              users
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={pagination.page <= 1 || isLoading}
                className="h-9 cursor-pointer rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-1 text-xs font-semibold text-muted-foreground">
                Page {pagination.page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={pagination.page >= totalPages || isLoading}
                className="h-9 cursor-pointer rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {menu && menuUser ? (
        <div
          ref={menuRef}
          role="menu"
          data-user-actions-menu
          aria-label={`Actions for ${getDisplayName(menuUser)}`}
          style={{ top: menu.top, left: menu.left }}
          className="fixed z-[120] w-56 rounded-xl border border-border/80 bg-card p-1.5 shadow-xl shadow-black/10"
        >
          {menuUser.id === currentUserId ? (
            <p className="px-2.5 py-2 text-xs leading-relaxed text-muted-foreground">
              You cannot change your own role or account status.
            </p>
          ) : (
            <>
              {menuUser.status === "active" ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(null)
                    setPendingAction({ type: "block", user: menuUser })
                  }}
                  className={cn(
                    menuItemClassName,
                    "text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
                  )}
                >
                  <Ban className="size-3.5" aria-hidden="true" />
                  Block User
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(null)
                    void updateUser(
                      menuUser,
                      { status: "active" },
                      `${getDisplayName(menuUser)} has been unblocked.`
                    )
                  }}
                  className={cn(
                    menuItemClassName,
                    "text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                  )}
                >
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Unblock User
                </button>
              )}

              {menuUser.role === "donor" ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(null)
                    void updateUser(
                      menuUser,
                      { role: "volunteer" },
                      `${getDisplayName(menuUser)} is now a volunteer.`
                    )
                  }}
                  className={cn(
                    menuItemClassName,
                    "text-foreground hover:bg-muted"
                  )}
                >
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Make Volunteer
                </button>
              ) : null}

              {menuUser.role === "donor" ||
              menuUser.role === "volunteer" ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(null)
                    setPendingAction({ type: "make-admin", user: menuUser })
                  }}
                  className={cn(
                    menuItemClassName,
                    "text-foreground hover:bg-muted"
                  )}
                >
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Make Admin
                </button>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      <Modal
        open={pendingAction !== null}
        onClose={() => {
          if (!busyId) {
            setPendingAction(null)
          }
        }}
        title={
          pendingAction?.type === "make-admin"
            ? "Promote user to admin?"
            : "Block user?"
        }
        description={
          pendingAction?.type === "make-admin"
            ? `${getDisplayName(
                pendingAction.user
              )} will get full administrator access, including managing users, requests, and funding.`
            : pendingAction
              ? `${getDisplayName(
                  pendingAction.user
                )} will no longer be able to sign in or use their dashboard until they are unblocked.`
              : undefined
        }
      >
        {pendingAction ? (
          <div className="rounded-xl bg-muted/35 px-4 py-3 text-sm">
            <p className="font-semibold text-foreground">
              {getDisplayName(pendingAction.user)}
            </p>
            <p className="mt-0.5 break-all text-xs text-muted-foreground">
              {pendingAction.user.email}
            </p>
          </div>
        ) : null}
        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setPendingAction(null)}
            disabled={busyId !== null}
            className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void confirmPendingAction()}
            disabled={busyId !== null}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
              pendingAction?.type === "make-admin"
                ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-500"
                : "bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500"
            )}
          >
            {busyId !== null ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : pendingAction?.type === "make-admin" ? (
              <ShieldCheck className="size-4" aria-hidden="true" />
            ) : (
              <Ban className="size-4" aria-hidden="true" />
            )}
            {pendingAction?.type === "make-admin"
              ? busyId !== null
                ? "Promoting..."
                : "Make Admin"
              : busyId !== null
                ? "Blocking..."
                : "Block User"}
          </button>
        </div>
      </Modal>
    </div>
  )
}
