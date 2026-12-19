"use client"

import * as React from "react"
import {
  ChevronDown,
  CircleAlert,
  Droplets,
  LoaderCircle,
  MapPin,
  MapPinned,
  RefreshCw,
  Search,
  SearchX,
  ShieldCheck,
  UserSearch,
  type LucideIcon,
} from "lucide-react"

import { BloodGroupBadge, EmptyState } from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import {
  districts,
  getUpazilasByDistrict,
  isDistrictId,
  isUpazilaInDistrict,
} from "@/lib/bangladesh-geo"
import { BLOOD_GROUPS, isBloodGroup } from "@/lib/blood-groups"
import {
  searchPublicDonors,
  type DonorSearchCriteria,
  type PublicDonor,
} from "@/lib/donors"
import { getDistrictName, getUpazilaName } from "@/lib/locations"
import { cn } from "@/lib/utils"

type FieldName = "bloodGroup" | "district" | "upazila"
type FieldErrors = Partial<Record<FieldName, string>>
type SearchStatus = "idle" | "loading" | "success" | "error"

const FIELD_ORDER: readonly FieldName[] = ["bloodGroup", "district", "upazila"]

const FIELD_IDS: Record<FieldName, string> = {
  bloodGroup: "donor-blood-group",
  district: "donor-district",
  upazila: "donor-upazila",
}

const trustPoints = [
  "No login required",
  "Active donors only",
  "Private details protected",
] as const

export function DonorSearch() {
  const [bloodGroup, setBloodGroup] = React.useState("")
  const [districtId, setDistrictId] = React.useState("")
  const [upazilaId, setUpazilaId] = React.useState("")
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({})

  const [status, setStatus] = React.useState<SearchStatus>("idle")
  const [donors, setDonors] = React.useState<PublicDonor[]>([])
  const [submittedCriteria, setSubmittedCriteria] =
    React.useState<DonorSearchCriteria | null>(null)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  const lastCriteriaRef = React.useRef<DonorSearchCriteria | null>(null)
  const requestSeqRef = React.useRef(0)
  const abortRef = React.useRef<AbortController | null>(null)
  const isLoading = status === "loading"

  const upazilaOptions = React.useMemo(() => {
    if (!districtId) {
      return [{ value: "", label: "Select district first" }]
    }

    return [
      { value: "", label: "Select upazila" },
      ...getUpazilasByDistrict(districtId).map((upazila) => ({
        value: upazila.id,
        label: upazila.name,
      })),
    ]
  }, [districtId])

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => {
      if (!current[field]) {
        return current
      }

      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleBloodGroupChange(value: string) {
    setBloodGroup(value)
    clearFieldError("bloodGroup")
  }

  function handleDistrictChange(value: string) {
    setDistrictId(value)
    setUpazilaId("")
    clearFieldError("district")
    clearFieldError("upazila")
  }

  function handleUpazilaChange(value: string) {
    setUpazilaId(value)
    clearFieldError("upazila")
  }

  function validateCriteria() {
    const errors: FieldErrors = {}

    if (!isBloodGroup(bloodGroup)) {
      errors.bloodGroup = "Please select a blood group."
    }

    if (!isDistrictId(districtId)) {
      errors.district = "Please select a district."
    }

    if (!districtId) {
      errors.upazila = "Please select a district first."
    } else if (!isUpazilaInDistrict(upazilaId, districtId)) {
      errors.upazila = "Please select an upazila in the chosen district."
    }

    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      const firstInvalidField = FIELD_ORDER.find((field) => errors[field])

      if (firstInvalidField) {
        document.getElementById(FIELD_IDS[firstInvalidField])?.focus()
      }

      return null
    }

    if (
      !isBloodGroup(bloodGroup) ||
      !isDistrictId(districtId) ||
      !isUpazilaInDistrict(upazilaId, districtId)
    ) {
      return null
    }

    return {
      bloodGroup,
      district: districtId,
      upazila: upazilaId,
    } satisfies DonorSearchCriteria
  }

  async function runSearch(criteria: DonorSearchCriteria) {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const requestId = ++requestSeqRef.current

    lastCriteriaRef.current = criteria
    setSubmittedCriteria(criteria)
    setStatus("loading")
    setErrorMessage(null)
    setDonors([])

    try {
      const results = await searchPublicDonors(criteria, controller.signal)

      if (requestId !== requestSeqRef.current) {
        return
      }

      setDonors(results)
      setStatus("success")
    } catch (error) {
      if (requestId !== requestSeqRef.current) {
        return
      }

      if (
        error &&
        typeof error === "object" &&
        "name" in error &&
        error.name === "AbortError"
      ) {
        return
      }

      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "We couldn't search for donors right now. Please check your connection and try again."
      )
      setStatus("error")
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isLoading) {
      return
    }

    const criteria = validateCriteria()

    if (!criteria) {
      return
    }

    void runSearch(criteria)
  }

  function handleRetry() {
    if (lastCriteriaRef.current && !isLoading) {
      void runSearch(lastCriteriaRef.current)
    }
  }

  return (
    <>
      <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-red-700 ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
              <UserSearch className="size-3.5" aria-hidden="true" />
              Public donor directory
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              Find Blood Donors Near You
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Select a blood group, district, and upazila to find active
              LifeDrop donors in your community. Every search requires all
              three details.
            </p>

            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground sm:text-sm">
              {trustPoints.map((point) => (
                <li key={point} className="inline-flex items-center gap-1.5">
                  <ShieldCheck
                    className="size-4 shrink-0 text-red-600 dark:text-red-500"
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="donor-search-heading"
        className="mt-6 rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <Search className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="donor-search-heading"
              className="text-base font-semibold text-foreground sm:text-lg"
            >
              Search donors
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              All three fields are required. Choose a district first, then pick
              an upazila from that district.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-5 grid gap-4 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto] lg:items-end"
        >
          <SearchSelect
            id={FIELD_IDS.bloodGroup}
            name="bloodGroup"
            label="Blood Group"
            icon={Droplets}
            placeholder="Select blood group"
            value={bloodGroup}
            onChange={handleBloodGroupChange}
            options={BLOOD_GROUPS.map((group) => ({
              value: group,
              label: group,
            }))}
            error={fieldErrors.bloodGroup}
            disabled={isLoading}
            required
          />

          <SearchSelect
            id={FIELD_IDS.district}
            name="district"
            label="District"
            icon={MapPinned}
            placeholder="Select district"
            value={districtId}
            onChange={handleDistrictChange}
            options={districts.map((district) => ({
              value: district.id,
              label: district.name,
            }))}
            error={fieldErrors.district}
            disabled={isLoading}
            required
          />

          <SearchSelect
            id={FIELD_IDS.upazila}
            name="upazila"
            label="Upazila"
            icon={MapPin}
            placeholder={districtId ? "Select upazila" : "Select district first"}
            value={upazilaId}
            onChange={handleUpazilaChange}
            options={upazilaOptions}
            error={fieldErrors.upazila}
            disabled={isLoading || !districtId}
            required
          />

          <Button
            type="submit"
            size="lg"
            disabled={isLoading}
            aria-busy={isLoading}
            className="h-11 w-full gap-2 rounded-xl bg-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all duration-200 hover:bg-red-700 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-70 lg:w-auto"
          >
            {isLoading ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
                Searching...
              </>
            ) : (
              <>
                <Search className="size-4" aria-hidden="true" />
                Search Donors
              </>
            )}
          </Button>
        </form>
      </section>

      <section
        aria-label="Donor search results"
        aria-live="polite"
        aria-busy={isLoading}
        className="mt-8"
      >
        {status === "idle" ? <InitialState /> : null}

        {status === "loading" ? <DonorResultsSkeleton /> : null}

        {status === "error" ? (
          <ErrorState
            message={
              errorMessage ??
              "We couldn't search for donors right now. Please check your connection and try again."
            }
            onRetry={handleRetry}
          />
        ) : null}

        {status === "success" && submittedCriteria ? (
          donors.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No donors found"
              description="No donors found matching your search. Try different search criteria."
            />
          ) : (
            <>
              <ResultsHeader
                count={donors.length}
                criteria={submittedCriteria}
              />
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {donors.map((donor, index) => (
                  <DonorCard
                    key={`${donor.name}-${donor.upazila}-${index}`}
                    donor={donor}
                  />
                ))}
              </div>
            </>
          )
        ) : null}
      </section>
    </>
  )
}

function InitialState() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-red-100/60 blur-3xl dark:bg-red-950/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 size-52 rounded-full bg-rose-100/60 blur-3xl dark:bg-rose-950/20"
      />

      <div className="relative mx-auto flex max-w-xl flex-col items-center">
        <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-900/60">
          <UserSearch className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Find Blood Donors Near You
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          Choose a blood group, district, and upazila above, then press{" "}
          <span className="font-semibold text-foreground">Search Donors</span>{" "}
          to see matching active donors in your area.
        </p>

        <ul className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-muted-foreground">
          {["Blood group", "District", "Upazila"].map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-3 py-1.5 shadow-sm"
            >
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-red-500"
              />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function ResultsHeader({
  count,
  criteria,
}: {
  count: number
  criteria: DonorSearchCriteria
}) {
  const location = [
    getUpazilaName(criteria.upazila),
    getDistrictName(criteria.district),
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2
          id="donor-results-heading"
          className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          Matching donors
        </h2>
        <p className="mt-1 text-sm text-muted-foreground" role="status">
          Showing {count} active {count === 1 ? "donor" : "donors"} matching
          your search.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <BloodGroupBadge
          group={criteria.bloodGroup}
          className="min-w-12 rounded-xl px-3 py-1.5 text-sm"
        />
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
          <MapPin
            className="size-3.5 shrink-0 text-red-500"
            aria-hidden="true"
          />
          {location}
        </span>
      </div>
    </div>
  )
}

function DonorCard({ donor }: { donor: PublicDonor }) {
  const initial = donor.name.trim().charAt(0).toUpperCase() || "D"
  const location = [
    getUpazilaName(donor.upazila),
    getDistrictName(donor.district),
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:shadow-lg hover:shadow-red-950/5 dark:hover:border-red-900/60 dark:hover:shadow-black/20 sm:p-6">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-600 to-rose-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-base font-bold text-red-600 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60"
          >
            {initial}
          </span>
          <div className="min-w-0">
            <h3 className="break-words text-base font-semibold leading-snug text-foreground">
              {donor.name}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Registered donor
            </p>
          </div>
        </div>
        <BloodGroupBadge
          group={donor.bloodGroup}
          className="min-w-14 shrink-0 rounded-2xl px-3 py-2 text-base shadow-md shadow-red-600/20"
        />
      </div>

      <ul className="mt-5 space-y-3 text-sm">
        <li className="flex items-start gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <MapPin className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Location</p>
            <p className="break-words font-medium text-foreground">
              {location || "Location not specified"}
            </p>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <Droplets className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Blood group</p>
            <p className="font-medium text-foreground">{donor.bloodGroup}</p>
          </div>
        </li>
      </ul>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
            donor.isAvailable
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
              : "border-border bg-muted/60 text-muted-foreground"
          )}
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          {donor.isAvailable ? "Available" : "Unavailable"}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[0.7rem] text-muted-foreground">
          <ShieldCheck
            className="size-3.5 shrink-0 text-red-500"
            aria-hidden="true"
          />
          Contact details kept private
        </span>
      </div>
    </article>
  )
}

function DonorResultsSkeleton() {
  return (
    <div role="status" aria-label="Searching for donors">
      <span className="sr-only">Searching for matching donors...</span>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <span className="block h-7 w-44 animate-pulse rounded-full bg-muted" />
          <span className="block h-4 w-64 max-w-full animate-pulse rounded-full bg-muted" />
        </div>
        <div className="flex gap-2">
          <span className="block h-8 w-14 animate-pulse rounded-full bg-muted" />
          <span className="block h-8 w-40 animate-pulse rounded-full bg-muted" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="block size-11 shrink-0 animate-pulse rounded-full bg-muted" />
                <div className="space-y-2">
                  <span className="block h-4 w-28 animate-pulse rounded-full bg-muted" />
                  <span className="block h-3 w-20 animate-pulse rounded-full bg-muted" />
                </div>
              </div>
              <span className="block h-11 w-16 shrink-0 animate-pulse rounded-2xl bg-muted" />
            </div>

            <div className="mt-5 space-y-3">
              {Array.from({ length: 2 }).map((__, row) => (
                <div key={row} className="flex items-center gap-3">
                  <span className="block size-8 shrink-0 animate-pulse rounded-lg bg-muted" />
                  <div className="flex-1 space-y-1.5">
                    <span className="block h-3 w-16 animate-pulse rounded-full bg-muted" />
                    <span className="block h-4 w-32 animate-pulse rounded-full bg-muted" />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-border/60 pt-4">
              <span className="block h-6 w-24 animate-pulse rounded-full bg-muted" />
              <span className="block h-3 w-28 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-6 py-12 text-center dark:border-red-900/50 dark:bg-red-950/20"
    >
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400">
        <CircleAlert className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-foreground">
        Unable to search donors
      </h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        className="mt-5 h-10 gap-2 rounded-full border-red-200 px-5 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-300 dark:hover:bg-red-950/30"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try Again
      </Button>
    </div>
  )
}

function SearchSelect({
  id,
  label,
  icon: Icon,
  error,
  options,
  onChange,
  placeholder,
  className,
  ...props
}: Omit<React.ComponentProps<"select">, "id" | "onChange" | "children"> & {
  id: string
  label: string
  icon: LucideIcon
  placeholder: string
  error?: string
  options: readonly { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  const errorId = `${id}-error`

  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {props.required ? (
          <span
            className="ml-0.5 text-red-600 dark:text-red-500"
            aria-hidden="true"
          >
            *
          </span>
        ) : null}
      </label>

      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "peer h-11 w-full cursor-pointer appearance-none rounded-xl border border-border bg-background pl-10 pr-10 text-sm text-foreground shadow-sm outline-none transition-[border-color,box-shadow] duration-200 hover:border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-red-900/70",
            error &&
              "border-red-300 hover:border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-900/70",
            className
          )}
          {...props}
        >
          <option value="">{placeholder}</option>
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

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
        >
          <CircleAlert
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          {error}
        </p>
      ) : null}
    </div>
  )
}
