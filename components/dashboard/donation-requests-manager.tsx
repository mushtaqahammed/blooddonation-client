"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Droplets,
  Pencil,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react"

import {
  DonationRequestForm,
  type DonationRequestFormValues,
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
  UrgencyBadge,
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
  type DonationRequest,
  type DonationStatus,
} from "@/lib/donation-types"
import { getDistrictName, getUpazilaName } from "@/lib/locations"
import { cn } from "@/lib/utils"

type ManagerRole = "donor" | "admin" | "volunteer"

export function DonationRequestsManager({ role }: { role: ManagerRole }) {
  const router = useRouter()
  const [requests, setRequests] = React.useState<DonationRequest[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [actionError, setActionError] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState<FeedbackMessage | null>(null)
  const [filters, setFilters] = React.useState({
    search: "",
    status: "",
    bloodGroup: "",
  })
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [reloadToken, setReloadToken] = React.useState(0)
  const [editing, setEditing] = React.useState<DonationRequest | null>(null)
  const [deleting, setDeleting] = React.useState<DonationRequest | null>(null)
  const [deleteError, setDeleteError] = React.useState<string | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const dismissFeedback = React.useCallback(() => setFeedback(null), [])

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
        const params = new URLSearchParams()

        if (filters.status) {
          params.set("status", filters.status)
        }

        if (filters.bloodGroup) {
          params.set("bloodGroup", filters.bloodGroup)
        }

        if (debouncedSearch) {
          params.set("search", debouncedSearch)
        }

        params.set("limit", "200")

        const query = params.toString()
        const response = await apiFetch(
          `/api/donation-requests${query ? `?${query}` : ""}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        )
        const payload = (await response.json().catch(() => null)) as
          | { requests?: DonationRequest[]; error?: string }
          | null

        if (!response.ok) {
          throw new Error(
            payload?.error ?? "Unable to load donation requests."
          )
        }

        setRequests(payload?.requests ?? [])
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
  }, [filters.status, filters.bloodGroup, debouncedSearch, reloadToken])

  async function updateStatus(
    request: DonationRequest,
    status: DonationStatus
  ) {
    if (busyId) {
      return
    }

    setActionError(null)
    setFeedback(null)
    setBusyId(request.id)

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
        throw new Error(payload?.error ?? "Unable to update the request status.")
      }

      const updated = payload.request
      setRequests((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      )
      setFeedback({
        tone: "success",
        message: `Donation request marked as ${DONATION_STATUS_LABELS[status].toLowerCase()}.`,
      })
      router.refresh()
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : "Unable to update the request status."
      setActionError(message)
      setFeedback({ tone: "error", message })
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

    const updated = payload.request
    setRequests((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    )
    setEditing(null)
    setFeedback({
      tone: "success",
      message: "Donation request updated successfully.",
    })
    router.refresh()
    return null
  }

  async function handleDelete() {
    if (!deleting || isDeleting) {
      return
    }

    setIsDeleting(true)
    setDeleteError(null)
    setFeedback(null)

    try {
      const response = await apiFetch(`/api/donation-requests/${deleting.id}`, {
        method: "DELETE",
      })
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to delete the donation request.")
      }

      setRequests((current) =>
        current.filter((item) => item.id !== deleting.id)
      )
      setDeleting(null)
      setFeedback({
        tone: "success",
        message: "Donation request deleted successfully.",
      })
      router.refresh()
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

  function renderStatusControl(request: DonationRequest) {
    if (role === "donor") {
      return <StatusBadge status={request.status} />
    }

    return (
      <div className="flex flex-col items-start gap-1.5">
        <StatusBadge status={request.status} />
        <select
          aria-label={`Update status for ${request.recipientName}`}
          value={request.status}
          onChange={(event) =>
            updateStatus(request, event.target.value as DonationStatus)
          }
          disabled={busyId === request.id}
          className="h-8 cursor-pointer rounded-lg border border-input bg-background px-2 text-xs font-medium text-foreground outline-none focus-visible:border-red-400 focus-visible:ring-2 focus-visible:ring-red-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/30"
        >
          {DONATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {DONATION_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>
    )
  }

  function renderActions(request: DonationRequest) {
    if (role === "volunteer") {
      return null
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {role === "donor" && request.status === "inprogress" ? (
          <>
            <button
              type="button"
              onClick={() => updateStatus(request, "done")}
              disabled={busyId === request.id}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Mark done
            </button>
            <button
              type="button"
              onClick={() => updateStatus(request, "canceled")}
              disabled={busyId === request.id}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <XCircle className="size-3.5" aria-hidden="true" />
              Cancel
            </button>
          </>
        ) : null}

        <button
          type="button"
          onClick={() => setEditing(request)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => {
            setDeleteError(null)
            setDeleting(request)
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/60"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          Delete
        </button>
      </div>
    )
  }

  const emptyTitle =
    role === "donor"
      ? "No donation requests yet"
      : "No donation requests match your filters"
  const emptyDescription =
    role === "donor"
      ? "Create your first donation request and it will appear here for you to manage."
      : "Try adjusting the search or filters to find the request you are looking for."

  return (
    <div className="space-y-4">
      <FeedbackToast feedback={feedback} onDismiss={dismissFeedback} />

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
            aria-label="Search donation requests"
            value={filters.search}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                search: event.target.value,
              }))
            }
            placeholder="Search recipient, hospital, donor..."
            className={cn(inputClassName, "pl-9")}
          />
        </div>

        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              status: event.target.value,
            }))
          }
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
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              bloodGroup: event.target.value,
            }))
          }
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
          title={emptyTitle}
          description={emptyDescription}
          action={
            role === "donor" ? (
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
          <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/70 bg-muted/35 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-5 py-3.5">Request</th>
                    <th className="px-5 py-3.5">Blood</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Donation</th>
                    <th className="px-5 py-3.5">Status</th>
                    {role !== "volunteer" ? (
                      <th className="px-5 py-3.5">Actions</th>
                    ) : null}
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
                        {role !== "donor" ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Requested by {request.donorName}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4">
                        <BloodGroupBadge group={request.bloodGroup} />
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
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {request.donationTime
                            ? formatTime(request.donationTime)
                            : "—"}
                        </p>
                        <div className="mt-1.5">
                          <UrgencyBadge urgency={request.urgency} />
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {renderStatusControl(request)}
                      </td>
                      {role !== "volunteer" ? (
                        <td className="px-5 py-4">
                          {renderActions(request)}
                        </td>
                      ) : null}
                    </tr>
                  ))}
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
                  <UrgencyBadge urgency={request.urgency} />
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
                    <dt className="text-muted-foreground">Donation date</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formatDate(request.donationDate)}
                      <span className="block text-muted-foreground">
                        {request.donationTime
                          ? formatTime(request.donationTime)
                          : "—"}
                      </span>
                    </dd>
                  </div>
                  {role !== "donor" ? (
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Requested by</dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {request.donorName}
                      </dd>
                    </div>
                  ) : null}
                </dl>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {renderStatusControl(request)}
                </div>

                {role !== "volunteer" ? (
                  <div className="mt-3 border-t border-border/60 pt-3">
                    {renderActions(request)}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="Edit donation request"
        description="Update the information shown to the LifeDrop team."
      >
        {editing ? (
          <DonationRequestForm
            key={editing.id}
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
            onSubmit={handleEdit}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => {
          if (!isDeleting) {
            setDeleting(null)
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
            onClick={() => setDeleting(null)}
            disabled={isDeleting}
            className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {isDeleting ? "Deleting..." : "Delete request"}
          </button>
        </div>
      </Modal>
    </div>
  )
}
