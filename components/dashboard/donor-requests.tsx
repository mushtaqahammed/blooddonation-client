"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Droplets,
  Eye,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react"

import {
  DonationRequestForm,
  type DonationRequestFormValues,
  type DonationRequestRequester,
} from "@/components/dashboard/donation-request-form"
import {
  FeedbackToast,
  type FeedbackMessage,
} from "@/components/dashboard/feedback-toast"
import { Modal } from "@/components/dashboard/modal"
import {
  BloodGroupBadge,
  EmptyState,
  ErrorBanner,
  LoadingTable,
  StatusBadge,
  inputClassName,
  selectClassName,
} from "@/components/dashboard/ui"
import { buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import { BLOOD_GROUPS } from "@/lib/blood-groups"
import {
  DONATION_STATUSES,
  DONATION_STATUS_LABELS,
  formatDate,
  formatTime,
  type DonationPagination,
  type DonationRequest,
  type DonationStatus,
} from "@/lib/donation-types"
import { getDistrictName, getUpazilaName } from "@/lib/locations"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 6

function detailsHref(id: string) {
  return `/dashboard/donor/my-donation-requests/${encodeURIComponent(id)}`
}

function buildDetailsHref(basePath?: string) {
  if (!basePath) {
    return detailsHref
  }

  return (id: string) => `${basePath}/${encodeURIComponent(id)}`
}

const actionButtonClass =
  "inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60"

function DonorRequestsTable({
  requests,
  busyId,
  onStatusChange,
  onEdit,
  onDelete,
  detailsBasePath,
  variant = "donor",
}: {
  requests: DonationRequest[]
  busyId: string | null
  onStatusChange: (request: DonationRequest, status: DonationStatus) => void
  onEdit: (request: DonationRequest) => void
  onDelete: (request: DonationRequest) => void
  detailsBasePath?: string
  variant?: "donor" | "admin"
}) {
  const getDetailsHref = buildDetailsHref(detailsBasePath)
  function renderActions(request: DonationRequest) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {variant === "admin" && request.status === "pending" ? (
          <>
            <button
              type="button"
              onClick={() => onStatusChange(request, "inprogress")}
              disabled={busyId === request.id}
              aria-label={`Mark ${request.recipientName} request as in progress`}
              className={cn(
                actionButtonClass,
                "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 focus-visible:ring-sky-500 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-950/60"
              )}
            >
              <Play className="size-3.5" aria-hidden="true" />
              Start
            </button>
            <button
              type="button"
              onClick={() => onStatusChange(request, "canceled")}
              disabled={busyId === request.id}
              aria-label={`Cancel ${request.recipientName} request`}
              className={cn(
                actionButtonClass,
                "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <XCircle className="size-3.5" aria-hidden="true" />
              Cancel
            </button>
          </>
        ) : null}

        {request.status === "inprogress" ? (
          <>
            <button
              type="button"
              onClick={() => onStatusChange(request, "done")}
              disabled={busyId === request.id}
              aria-label={`Mark ${request.recipientName} request as done`}
              className={cn(
                actionButtonClass,
                "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus-visible:ring-emerald-500 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
              )}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Done
            </button>
            <button
              type="button"
              onClick={() => onStatusChange(request, "canceled")}
              disabled={busyId === request.id}
              aria-label={`Cancel ${request.recipientName} request`}
              className={cn(
                actionButtonClass,
                "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <XCircle className="size-3.5" aria-hidden="true" />
              Cancel
            </button>
          </>
        ) : null}

        <button
          type="button"
          onClick={() => onEdit(request)}
          disabled={busyId === request.id}
          className={cn(
            actionButtonClass,
            "border-border bg-background text-foreground hover:bg-muted"
          )}
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(request)}
          disabled={busyId === request.id}
          className={cn(
            actionButtonClass,
            "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus-visible:ring-rose-500 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/60"
          )}
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          Delete
        </button>
        <Link
          href={getDetailsHref(request.id)}
          className={cn(
            actionButtonClass,
            "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 focus-visible:ring-sky-500 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-950/60"
          )}
        >
          <Eye className="size-3.5" aria-hidden="true" />
          View
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 bg-muted/35 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3.5">Recipient</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Donation</th>
                <th className="px-5 py-3.5">Blood</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Donor info</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {requests.map((request) => (
                <tr
                  key={request.id}
                  className="align-top transition-colors hover:bg-muted/20"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-foreground">
                      {request.recipientName}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {request.hospitalName}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-xs leading-relaxed text-muted-foreground">
                    <p className="font-medium text-foreground">
                      {getUpazilaName(request.upazila)}
                    </p>
                    <p>{getDistrictName(request.district)}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-foreground">
                      {formatDate(request.donationDate)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {request.donationTime
                        ? formatTime(request.donationTime)
                        : "—"}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <BloodGroupBadge group={request.bloodGroup} />
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={request.status} />
                  </td>
                  <td className="px-5 py-4 text-xs leading-relaxed">
                    <p className="font-semibold text-foreground">
                      {request.donorName || "—"}
                    </p>
                    {request.donorEmail ? (
                      <p className="mt-0.5 break-all text-muted-foreground">
                        {request.donorEmail}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-5 py-4">{renderActions(request)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3 lg:hidden">
        {requests.map((request) => (
          <article
            key={request.id}
            className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <BloodGroupBadge group={request.bloodGroup} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {request.recipientName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {request.hospitalName}
                  </p>
                </div>
              </div>
              <StatusBadge status={request.status} className="shrink-0" />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-muted/30 p-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Location</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {getUpazilaName(request.upazila)},{" "}
                  {getDistrictName(request.district)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Donation</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {formatDate(request.donationDate)}
                  <span className="block text-muted-foreground">
                    {request.donationTime
                      ? formatTime(request.donationTime)
                      : "—"}
                  </span>
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground">Donor information</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {request.donorName || "—"}
                </dd>
                {request.donorEmail ? (
                  <dd className="break-all text-muted-foreground">
                    {request.donorEmail}
                  </dd>
                ) : null}
              </div>
            </dl>

            <div className="mt-3 border-t border-border/60 pt-3">
              {renderActions(request)}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

function useDonorRequestMutations({
  initialFeedback,
  onUpdated,
  onDeleted,
  onAfterMutation,
}: {
  initialFeedback?: FeedbackMessage | null
  onUpdated: (request: DonationRequest) => void
  onDeleted: (id: string) => void
  onAfterMutation?: () => void
}) {
  const router = useRouter()
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [editing, setEditing] = React.useState<DonationRequest | null>(null)
  const [deleting, setDeleting] = React.useState<DonationRequest | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [deleteError, setDeleteError] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState<FeedbackMessage | null>(
    initialFeedback ?? null
  )
  const dismissFeedback = React.useCallback(() => setFeedback(null), [])

  async function updateStatus(
    request: DonationRequest,
    status: DonationStatus
  ) {
    if (busyId) {
      return
    }

    setBusyId(request.id)
    setFeedback(null)

    try {
      const response = await apiFetch(`/api/donation-requests/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const payload = (await response.json().catch(() => null)) as
        | { request?: DonationRequest; error?: string }
        | null

      if (!response.ok || !payload?.request) {
        throw new Error(
          payload?.error ?? "Unable to update the donation request status."
        )
      }

      onUpdated(payload.request)
      setFeedback({
        tone: "success",
        message:
          status === "inprogress"
            ? "Donation request marked as in progress."
            : status === "done"
              ? "Donation request marked as done."
              : status === "canceled"
                ? "Donation request canceled."
                : "Donation request status updated.",
      })
      router.refresh()
      onAfterMutation?.()
    } catch (updateError) {
      setFeedback({
        tone: "error",
        message:
          updateError instanceof Error
            ? updateError.message
            : "Unable to update the donation request status.",
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleEdit(values: DonationRequestFormValues) {
    if (!editing) {
      return "The selected request is no longer available."
    }

    const response = await apiFetch(`/api/donation-requests/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    })
    const payload = (await response.json().catch(() => null)) as
      | { request?: DonationRequest; error?: string }
      | null

    if (!response.ok || !payload?.request) {
      return payload?.error ?? "Unable to update the donation request."
    }

    onUpdated(payload.request)
    setEditing(null)
    setFeedback({
      tone: "success",
      message: "Donation request updated successfully.",
    })
    router.refresh()
    onAfterMutation?.()
    return null
  }

  async function handleDelete() {
    if (!deleting || isDeleting) {
      return
    }

    setIsDeleting(true)
    setDeleteError(null)

    try {
      const response = await apiFetch(`/api/donation-requests/${deleting.id}`, {
        method: "DELETE",
      })
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null

      if (!response.ok) {
        throw new Error(
          payload?.error ?? "Unable to delete the donation request."
        )
      }

      const deletedId = deleting.id
      setDeleting(null)
      onDeleted(deletedId)
      setFeedback({
        tone: "success",
        message: "Donation request deleted successfully.",
      })
      router.refresh()
      onAfterMutation?.()
    } catch (deleteRequestError) {
      const message =
        deleteRequestError instanceof Error
          ? deleteRequestError.message
          : "Unable to delete the donation request."
      setDeleteError(message)
      setFeedback({ tone: "error", message })
    } finally {
      setIsDeleting(false)
    }
  }

  return {
    busyId,
    editing,
    setEditing,
    deleting,
    setDeleting,
    isDeleting,
    deleteError,
    setDeleteError,
    feedback,
    dismissFeedback,
    updateStatus,
    handleEdit,
    handleDelete,
  }
}

function DonorRequestDialogs({
  controller,
  requester,
}: {
  controller: ReturnType<typeof useDonorRequestMutations>
  requester?: DonationRequestRequester
}) {
  const { editing, deleting, isDeleting, deleteError } = controller
  const dialogRequester =
    requester ??
    (editing
      ? {
          name: editing.donorName,
          email: editing.donorEmail ?? "",
        }
      : undefined)

  return (
    <>
      <Modal
        open={editing !== null}
        onClose={() => {
          if (!isDeleting) {
            controller.setEditing(null)
          }
        }}
        title="Edit donation request"
        description="Update the information shown to donors and volunteers."
      >
        {editing ? (
          <DonationRequestForm
            key={editing.id}
            requester={dialogRequester}
            initialValues={{
              recipientName: editing.recipientName,
              bloodGroup: editing.bloodGroup,
              district: editing.district,
              upazila: editing.upazila,
              hospitalName: editing.hospitalName,
              address: editing.address,
              donationDate: editing.donationDate,
              donationTime: editing.donationTime,
              message: editing.message,
            }}
            submitLabel="Save changes"
            onSubmit={controller.handleEdit}
            onCancel={() => controller.setEditing(null)}
          />
        ) : null}
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => {
          if (!isDeleting) {
            controller.setDeleting(null)
          }
        }}
        title="Delete donation request?"
        description={
          deleting
            ? `This will permanently remove the request for ${deleting.recipientName}. This action cannot be undone.`
            : undefined
        }
      >
        {deleteError ? (
          <div className="mb-4">
            <ErrorBanner message={deleteError} />
          </div>
        ) : null}
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => controller.setDeleting(null)}
            disabled={isDeleting}
            className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={controller.handleDelete}
            disabled={isDeleting}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {isDeleting ? "Deleting..." : "Delete request"}
          </button>
        </div>
      </Modal>
    </>
  )
}

export function DonorRecentRequests({
  requests: initialRequests,
  requester,
}: {
  requests: DonationRequest[]
  requester: DonationRequestRequester
}) {
  const [requests, setRequests] =
    React.useState<DonationRequest[]>(initialRequests)

  const controller = useDonorRequestMutations({
    onUpdated: (updated) => {
      setRequests((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      )
    },
    onDeleted: (id) => {
      setRequests((current) => current.filter((item) => item.id !== id))
    },
  })

  return (
    <>
      <section aria-label="Recent donation requests" className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Recent donation requests
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Your three most recently created requests.
            </p>
          </div>
          <Link
            href="/dashboard/my-donation-requests"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            View all
          </Link>
        </div>

        {requests.length > 0 ? (
          <DonorRequestsTable
            requests={requests}
            busyId={controller.busyId}
            onStatusChange={controller.updateStatus}
            onEdit={controller.setEditing}
            onDelete={(request) => {
              controller.setDeleteError(null)
              controller.setDeleting(request)
            }}
          />
        ) : (
          <EmptyState
            icon={Droplets}
            title="No donation requests yet"
            description="Create your first blood donation request and it will appear here."
            action={
              <Link
                href="/dashboard/create-donation-request"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
                )}
              >
                <Plus className="size-4" aria-hidden="true" />
                Create Donation Request
              </Link>
            }
          />
        )}
      </section>

      <DonorRequestDialogs controller={controller} requester={requester} />
      <FeedbackToast
        feedback={controller.feedback}
        onDismiss={controller.dismissFeedback}
      />
    </>
  )
}

function RequestsBrowser({
  variant,
  requester,
  successMessage,
  endpoint,
  detailsBasePath,
}: {
  variant: "donor" | "admin"
  requester?: DonationRequestRequester
  successMessage?: string
  endpoint: string
  detailsBasePath: string
}) {
  const [requests, setRequests] = React.useState<DonationRequest[]>([])
  const [pagination, setPagination] = React.useState<DonationPagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  })
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filters, setFilters] = React.useState({
    search: "",
    status: "",
    bloodGroup: "",
  })
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [reloadToken, setReloadToken] = React.useState(0)

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim())
    }, 250)

    return () => window.clearTimeout(timer)
  }, [filters.search])

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadRequests() {
      setIsLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        })

        if (filters.status) {
          params.set("status", filters.status)
        }

        if (filters.bloodGroup) {
          params.set("bloodGroup", filters.bloodGroup)
        }

        if (debouncedSearch) {
          params.set("search", debouncedSearch)
        }

        const response = await apiFetch(
          `${endpoint}?${params.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        )
        const payload = (await response.json().catch(() => null)) as
          | {
              requests?: DonationRequest[]
              pagination?: DonationPagination
              error?: string
            }
          | null

        if (!response.ok) {
          throw new Error(
            payload?.error ?? "Unable to load donation requests."
          )
        }

        const nextRequests = payload?.requests ?? []
        const nextPagination = payload?.pagination ?? {
          page,
          limit: PAGE_SIZE,
          total: nextRequests.length,
          totalPages: nextRequests.length > 0 ? 1 : 0,
        }

        setRequests(nextRequests)
        setPagination(nextPagination)

        if (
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
          loadError instanceof Error
            ? loadError.message
            : "Unable to load donation requests."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadRequests()

    return () => controller.abort()
  }, [
    filters.status,
    filters.bloodGroup,
    debouncedSearch,
    page,
    reloadToken,
    endpoint,
  ])

  const controller = useDonorRequestMutations({
    initialFeedback: successMessage
      ? { tone: "success", message: successMessage }
      : null,
    onUpdated: (updated) => {
      setRequests((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      )
    },
    onDeleted: (id) => {
      setRequests((current) => current.filter((item) => item.id !== id))
    },
    onAfterMutation: () => setReloadToken((token) => token + 1),
  })

  const totalPages = Math.max(1, pagination.totalPages)
  const rangeStart =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1
  const rangeEnd = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  )
  const hasFilters = Boolean(
    filters.status || filters.bloodGroup || debouncedSearch
  )

  return (
    <div className="space-y-4">
      <FeedbackToast
        feedback={controller.feedback}
        onDismiss={controller.dismissFeedback}
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search donation requests"
            value={filters.search}
            onChange={(event) => {
              setPage(1)
              setFilters((current) => ({
                ...current,
                search: event.target.value,
              }))
            }}
            placeholder="Search recipient, hospital, donor..."
            className={cn(inputClassName, "pl-9")}
          />
        </div>

        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) => {
            setPage(1)
            setFilters((current) => ({
              ...current,
              status: event.target.value,
            }))
          }}
          className={cn(selectClassName, "sm:w-44")}
        >
          <option value="">All statuses</option>
          {DONATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {DONATION_STATUS_LABELS[status]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by blood group"
          value={filters.bloodGroup}
          onChange={(event) => {
            setPage(1)
            setFilters((current) => ({
              ...current,
              bloodGroup: event.target.value,
            }))
          }}
          className={cn(selectClassName, "sm:w-40")}
        >
          <option value="">All blood groups</option>
          {BLOOD_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <ErrorBanner
          message={error}
          onRetry={() => setReloadToken((token) => token + 1)}
        />
      ) : isLoading && requests.length === 0 ? (
        <LoadingTable rows={5} />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Droplets}
          title={
            hasFilters
              ? "No donation requests match your filters"
              : "No donation requests yet"
          }
          description={
            hasFilters
              ? "Try adjusting the search or filters to find the request you are looking for."
              : variant === "admin"
                ? "Donation requests created by donors will appear here once submitted."
                : "Create your first donation request and it will appear here for you to manage."
          }
          action={
            variant === "donor" ? (
              <Link
                href="/dashboard/donor/create-donation-request"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
                )}
              >
                <Plus className="size-4" aria-hidden="true" />
                Create Donation Request
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <DonorRequestsTable
            requests={requests}
            busyId={controller.busyId}
            onStatusChange={controller.updateStatus}
            onEdit={controller.setEditing}
            onDelete={(request) => {
              controller.setDeleteError(null)
              controller.setDeleting(request)
            }}
            detailsBasePath={detailsBasePath}
            variant={variant}
          />

          {isLoading ? (
            <p className="text-xs text-muted-foreground">
              Updating results...
            </p>
          ) : null}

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
              requests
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

      <DonorRequestDialogs
        controller={controller}
        requester={variant === "donor" ? requester : undefined}
      />
    </div>
  )
}

export function DonorMyRequests({
  requester,
  successMessage,
}: {
  requester: DonationRequestRequester
  successMessage?: string
}) {
  return (
    <RequestsBrowser
      variant="donor"
      requester={requester}
      successMessage={successMessage}
      endpoint="/api/donation-requests"
      detailsBasePath="/dashboard/donor/my-donation-requests"
    />
  )
}

export function AdminAllDonationRequests() {
  return (
    <RequestsBrowser
      variant="admin"
      endpoint="/api/donation-requests/admin"
      detailsBasePath="/dashboard/admin/all-blood-donation-requests"
    />
  )
}
