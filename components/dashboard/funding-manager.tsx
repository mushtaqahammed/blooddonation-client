"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  CircleDollarSign,
  HandCoins,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"

import {
  FeedbackToast,
  type FeedbackMessage,
} from "@/components/dashboard/feedback-toast"
import { Modal } from "@/components/dashboard/modal"
import {
  EmptyState,
  ErrorBanner,
  LoadingTable,
  StatCard,
  inputClassName,
  textareaClassName,
} from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import type { FundingSummary } from "@/lib/funding"
import {
  formatCurrency,
  formatDate,
  type FundingRecord,
} from "@/lib/donation-types"

type FundingFormValues = {
  title: string
  amount: string
  receivedDate: string
  note: string
}

function FundingForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initialValues?: Partial<FundingFormValues>
  submitLabel: string
  onSubmit: (values: {
    title: string
    amount: number
    receivedDate: string
    note: string
  }) => Promise<string | null | void>
  onCancel: () => void
}) {
  const [values, setValues] = React.useState<FundingFormValues>({
    title: initialValues?.title ?? "",
    amount: initialValues?.amount ?? "",
    receivedDate: initialValues?.receivedDate ?? "",
    note: initialValues?.note ?? "",
  })
  const [error, setError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const submitLock = React.useRef(false)

  function updateField(field: keyof FundingFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitLock.current) {
      return
    }

    setError(null)

    if (!values.title.trim()) {
      setError("Funding title is required.")
      return
    }

    const amount = Number(values.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Amount must be a number greater than 0.")
      return
    }

    if (!values.receivedDate) {
      setError("Please select the received date.")
      return
    }

    submitLock.current = true
    setIsSubmitting(true)

    try {
      const result = await onSubmit({
        title: values.title.trim(),
        amount,
        receivedDate: values.receivedDate,
        note: values.note.trim(),
      })

      if (typeof result === "string") {
        setError(result)
      }
    } catch {
      setError("Unable to reach the server. Please try again.")
    } finally {
      submitLock.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error ? <ErrorBanner message={error} /> : null}

      <div className="space-y-2">
        <label
          htmlFor="funding-title"
          className="text-sm font-medium text-foreground"
        >
          Funding title <span className="text-red-600">*</span>
        </label>
        <input
          id="funding-title"
          type="text"
          value={values.title}
          onChange={(event) => updateField("title", event.target.value)}
          placeholder="e.g. Community blood drive support"
          maxLength={120}
          disabled={isSubmitting}
          required
          className={inputClassName}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="funding-amount"
            className="text-sm font-medium text-foreground"
          >
            Amount (BDT) <span className="text-red-600">*</span>
          </label>
          <input
            id="funding-amount"
            type="number"
            min="1"
            step="0.01"
            value={values.amount}
            onChange={(event) => updateField("amount", event.target.value)}
            placeholder="e.g. 25000"
            disabled={isSubmitting}
            required
            className={inputClassName}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="funding-date"
            className="text-sm font-medium text-foreground"
          >
            Received date <span className="text-red-600">*</span>
          </label>
          <input
            id="funding-date"
            type="date"
            value={values.receivedDate}
            onChange={(event) =>
              updateField("receivedDate", event.target.value)
            }
            disabled={isSubmitting}
            required
            className={inputClassName}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="funding-note"
          className="text-sm font-medium text-foreground"
        >
          Note
        </label>
        <textarea
          id="funding-note"
          value={values.note}
          onChange={(event) => updateField("note", event.target.value)}
          placeholder="Optional details about this funding record."
          rows={4}
          maxLength={600}
          disabled={isSubmitting}
          className={textareaClassName}
        />
      </div>

      <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10 rounded-xl px-4"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-10 rounded-xl bg-red-600 px-5 font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700 focus-visible:ring-red-500/40"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  )
}

export function FundingManager({ role }: { role: "admin" | "volunteer" }) {
  const router = useRouter()
  const [records, setRecords] = React.useState<FundingRecord[]>([])
  const [summary, setSummary] = React.useState<FundingSummary | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState<FeedbackMessage | null>(null)
  const [reloadToken, setReloadToken] = React.useState(0)
  const [formState, setFormState] = React.useState<
    { mode: "create" } | { mode: "edit"; record: FundingRecord } | null
  >(null)
  const [deleting, setDeleting] = React.useState<FundingRecord | null>(null)
  const [deleteError, setDeleteError] = React.useState<string | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const isAdmin = role === "admin"
  const dismissFeedback = React.useCallback(() => setFeedback(null), [])

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadFunding() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await apiFetch("/api/funding", {
          signal: controller.signal,
          cache: "no-store",
        })
        const payload = (await response.json().catch(() => null)) as
          | { funding?: FundingRecord[]; summary?: FundingSummary; error?: string }
          | null

        if (!response.ok) {
          throw new Error(payload?.error ?? "Unable to load funding records.")
        }

        setRecords(payload?.funding ?? [])
        setSummary(payload?.summary ?? null)
      } catch (loadError) {
        if (controller.signal.aborted) {
          return
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load funding records."
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadFunding()

    return () => controller.abort()
  }, [reloadToken])

  const manualFunding = records.reduce((sum, record) => sum + record.amount, 0)
  const totalFunding = summary ? summary.totalFunding : manualFunding
  const totalFundingRecords = summary
    ? summary.totalFundingRecords
    : records.length

  async function handleSubmit(values: {
    title: string
    amount: number
    receivedDate: string
    note: string
  }) {
    if (!formState) {
      return "The funding form is not available."
    }

    const isEdit = formState.mode === "edit"
    const url = isEdit
      ? `/api/funding/${formState.record.id}`
      : "/api/funding"
    const response = await apiFetch(url, {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    })
    const payload = (await response.json().catch(() => null)) as
      | { funding?: FundingRecord; error?: string }
      | null

    if (!response.ok || !payload?.funding) {
      return payload?.error ?? "Unable to save the funding record."
    }

    const saved = payload.funding
    setRecords((current) => {
      const next = isEdit
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...current]

      return [...next].sort((a, b) =>
        b.receivedDate.localeCompare(a.receivedDate)
      )
    })
    setFormState(null)
    setFeedback({
      tone: "success",
      message: isEdit
        ? "Funding record updated successfully."
        : "Funding record added successfully.",
    })
    setReloadToken((token) => token + 1)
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
      const response = await apiFetch(`/api/funding/${deleting.id}`, {
        method: "DELETE",
      })
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to delete the funding record.")
      }

      setRecords((current) =>
        current.filter((record) => record.id !== deleting.id)
      )
      setDeleting(null)
      setFeedback({
        tone: "success",
        message: "Funding record deleted successfully.",
      })
      setReloadToken((token) => token + 1)
      router.refresh()
    } catch (deleteRequestError) {
      const message =
        deleteRequestError instanceof Error
          ? deleteRequestError.message
          : "Unable to delete the funding record."
      setDeleteError(message)
      setFeedback({ tone: "error", message })
    } finally {
      setIsDeleting(false)
    }
  }

  function renderRecordActions(record: FundingRecord) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setFormState({ mode: "edit", record })}
          aria-label={`Edit funding record ${record.title}`}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => {
            setDeleteError(null)
            setDeleting(record)
          }}
          aria-label={`Delete funding record ${record.title}`}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/60"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          Delete
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <FeedbackToast feedback={feedback} onDismiss={dismissFeedback} />

      <section
        aria-label="Funding summary"
        className="grid gap-4 sm:grid-cols-2"
      >
        <StatCard
          label="Total Funding"
          value={formatCurrency(totalFunding)}
          hint="Verified online gifts plus recorded funding"
          icon={HandCoins}
          tone="emerald"
        />
        <StatCard
          label="Funding Records"
          value={totalFundingRecords}
          hint={
            summary
              ? `${summary.verifiedOnlineTransactions} verified online ${
                  summary.verifiedOnlineTransactions === 1
                    ? "contribution"
                    : "contributions"
                }`
              : "Contributions recorded by admins"
          }
          icon={CircleDollarSign}
          tone="red"
        />
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Manual funding records
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {isAdmin
              ? "Add, edit, or remove admin-recorded funding. Verified online gifts are counted in the totals above."
              : "Read-only view of funding records managed by admins. Verified online gifts are counted in the totals above."}
          </p>
        </div>
        {isAdmin ? (
          <Button
            type="button"
            size="lg"
            onClick={() => setFormState({ mode: "create" })}
            className="h-10 w-fit cursor-pointer gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white shadow-sm shadow-red-600/20 hover:bg-red-700"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add funding
          </Button>
        ) : null}
      </div>

      {error ? (
        <ErrorBanner
          message={error}
          onRetry={() => setReloadToken((token) => token + 1)}
        />
      ) : isLoading && records.length === 0 ? (
        <LoadingTable rows={4} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={HandCoins}
          title="No funding records yet"
          description={
            isAdmin
              ? "Add the first funding record to start tracking community support."
              : "Funding records added by administrators will appear here."
          }
          action={
            isAdmin ? (
              <Button
                type="button"
                size="lg"
                onClick={() => setFormState({ mode: "create" })}
                className="h-10 cursor-pointer gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add funding
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/70 bg-muted/35 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-5 py-3.5">Funding</th>
                    <th className="px-5 py-3.5">Received</th>
                    <th className="px-5 py-3.5">Recorded by</th>
                    <th className="px-5 py-3.5 text-right">Amount</th>
                    {isAdmin ? (
                      <th className="px-5 py-3.5">Actions</th>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {records.map((record) => (
                    <tr
                      key={record.id}
                      className="align-top transition-colors hover:bg-muted/20"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">
                          {record.title}
                        </p>
                        {record.note ? (
                          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                            {record.note}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        {formatDate(record.receivedDate)}
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        {record.createdByName || "—"}
                      </td>
                      <td className="px-5 py-4 text-right text-sm font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                        {formatCurrency(record.amount)}
                      </td>
                      {isAdmin ? (
                        <td className="px-5 py-4">
                          {renderRecordActions(record)}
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
            {records.map((record) => (
              <article
                key={record.id}
                className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {record.title}
                    </p>
                    {record.note ? (
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {record.note}
                      </p>
                    ) : null}
                  </div>
                  <p className="shrink-0 text-sm font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {formatCurrency(record.amount)}
                  </p>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-muted/30 p-3 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Received</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formatDate(record.receivedDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Recorded by</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {record.createdByName || "—"}
                    </dd>
                  </div>
                </dl>

                {isAdmin ? (
                  <div className="mt-3 border-t border-border/60 pt-3">
                    {renderRecordActions(record)}
                  </div>
                ) : null}
              </article>
            ))}
            {isLoading ? (
              <p className="text-xs text-muted-foreground">
                Updating results...
              </p>
            ) : null}
          </div>
        </>
      )}

      <Modal
        open={formState !== null}
        onClose={() => setFormState(null)}
        title={formState?.mode === "edit" ? "Edit funding record" : "Add funding record"}
        description={
          formState?.mode === "edit"
            ? "Update the funding information below."
            : "Record a new funding contribution for LifeDrop."
        }
      >
        {formState ? (
          <FundingForm
            key={
              formState.mode === "edit" ? formState.record.id : "new-funding"
            }
            initialValues={
              formState.mode === "edit"
                ? {
                    title: formState.record.title,
                    amount: String(formState.record.amount),
                    receivedDate: formState.record.receivedDate,
                    note: formState.record.note,
                  }
                : undefined
            }
            submitLabel={
              formState.mode === "edit" ? "Save changes" : "Add funding"
            }
            onSubmit={handleSubmit}
            onCancel={() => setFormState(null)}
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
        title="Delete funding record?"
        description={
          deleting
            ? `This will permanently remove "${deleting.title}" from funding records.`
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
            {isDeleting ? "Deleting..." : "Delete record"}
          </button>
        </div>
      </Modal>
    </div>
  )
}
