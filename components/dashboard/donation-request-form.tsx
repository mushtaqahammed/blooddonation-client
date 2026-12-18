"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  ErrorBanner,
  inputClassName,
  selectClassName,
  textareaClassName,
} from "@/components/dashboard/ui"
import { BLOOD_GROUPS, isBloodGroup } from "@/lib/blood-groups"
import {
  districts,
  getUpazilasByDistrict,
  isDistrictId,
  isUpazilaInDistrict,
} from "@/lib/bangladesh-geo"
import { cn } from "@/lib/utils"

export type DonationRequestFormValues = {
  recipientName: string
  bloodGroup: string
  district: string
  upazila: string
  hospitalName: string
  address: string
  donationDate: string
  donationTime: string
  message: string
}

export type DonationRequestRequester = {
  name: string
  email: string
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function createInitialValues(
  initial?: Partial<DonationRequestFormValues>
): DonationRequestFormValues {
  return {
    recipientName: initial?.recipientName ?? "",
    bloodGroup: initial?.bloodGroup ?? "",
    district: initial?.district ?? "",
    upazila: initial?.upazila ?? "",
    hospitalName: initial?.hospitalName ?? "",
    address: initial?.address ?? "",
    donationDate: initial?.donationDate ?? "",
    donationTime: initial?.donationTime ?? "",
    message: initial?.message ?? "",
  }
}

function validateValues(values: DonationRequestFormValues) {
  if (!values.recipientName.trim()) {
    return "Please enter the recipient name."
  }

  if (!isBloodGroup(values.bloodGroup)) {
    return "Please select a blood group."
  }

  if (!isDistrictId(values.district)) {
    return "Please select a district."
  }

  if (!isUpazilaInDistrict(values.upazila, values.district)) {
    return "Please select a valid upazila for the chosen district."
  }

  if (!values.hospitalName.trim()) {
    return "Please enter the hospital name."
  }

  if (!values.address.trim()) {
    return "Please enter the full address."
  }

  if (
    !DATE_PATTERN.test(values.donationDate) ||
    Number.isNaN(new Date(`${values.donationDate}T00:00:00Z`).getTime())
  ) {
    return "Please select a valid donation date."
  }

  if (!TIME_PATTERN.test(values.donationTime)) {
    return "Please select a valid donation time."
  }

  if (!values.message.trim()) {
    return "Please enter a request message."
  }

  return null
}

export function DonationRequestForm({
  initialValues,
  requester,
  submitLabel,
  onSubmit,
  onCancel,
  resetOnSuccess = false,
}: {
  initialValues?: Partial<DonationRequestFormValues>
  requester?: DonationRequestRequester
  submitLabel: string
  onSubmit: (values: DonationRequestFormValues) => Promise<string | null | void>
  onCancel?: () => void
  resetOnSuccess?: boolean
}) {
  const [values, setValues] = React.useState<DonationRequestFormValues>(() =>
    createInitialValues(initialValues)
  )
  const [error, setError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const submitLock = React.useRef(false)

  const upazilaOptions = React.useMemo(
    () => getUpazilasByDistrict(values.district),
    [values.district]
  )

  function updateField<K extends keyof DonationRequestFormValues>(
    field: K,
    value: DonationRequestFormValues[K]
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function handleDistrictChange(value: string) {
    setValues((current) => ({
      ...current,
      district: value,
      upazila: value === current.district ? current.upazila : "",
    }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitLock.current) {
      return
    }

    setError(null)
    const validationError = validateValues(values)

    if (validationError) {
      setError(validationError)
      return
    }

    submitLock.current = true
    setIsSubmitting(true)

    try {
      const result = await onSubmit({
        recipientName: values.recipientName.trim(),
        bloodGroup: values.bloodGroup,
        district: values.district,
        upazila: values.upazila,
        hospitalName: values.hospitalName.trim(),
        address: values.address.trim(),
        donationDate: values.donationDate,
        donationTime: values.donationTime,
        message: values.message.trim(),
      })

      if (typeof result === "string") {
        setError(result)
        return
      }

      if (resetOnSuccess) {
        setValues(createInitialValues(initialValues))
      }
    } catch {
      setError(
        "Unable to reach the server. Please check your connection and try again."
      )
    } finally {
      submitLock.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error ? <ErrorBanner message={error} /> : null}

      {requester ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="donation-requester-name"
              className="text-sm font-medium text-foreground"
            >
              Requester name
            </label>
            <input
              id="donation-requester-name"
              name="requesterName"
              type="text"
              value={requester.name}
              readOnly
              aria-readonly="true"
              className={cn(inputClassName, "bg-muted/50 text-muted-foreground")}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="donation-requester-email"
              className="text-sm font-medium text-foreground"
            >
              Requester email
            </label>
            <input
              id="donation-requester-email"
              name="requesterEmail"
              type="email"
              value={requester.email}
              readOnly
              aria-readonly="true"
              className={cn(inputClassName, "bg-muted/50 text-muted-foreground")}
            />
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        <label
          htmlFor="donation-recipient-name"
          className="text-sm font-medium text-foreground"
        >
          Recipient name <span className="text-red-600">*</span>
        </label>
        <input
          id="donation-recipient-name"
          name="recipientName"
          type="text"
          value={values.recipientName}
          onChange={(event) => updateField("recipientName", event.target.value)}
          placeholder="e.g. Rahim Uddin"
          maxLength={120}
          disabled={isSubmitting}
          required
          className={inputClassName}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="donation-district"
            className="text-sm font-medium text-foreground"
          >
            Recipient district <span className="text-red-600">*</span>
          </label>
          <select
            id="donation-district"
            name="district"
            value={values.district}
            onChange={(event) => handleDistrictChange(event.target.value)}
            disabled={isSubmitting}
            required
            className={selectClassName}
          >
            <option value="">Select district</option>
            {districts.map((district) => (
              <option key={district.id} value={district.id}>
                {district.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="donation-upazila"
            className="text-sm font-medium text-foreground"
          >
            Recipient upazila <span className="text-red-600">*</span>
          </label>
          <select
            id="donation-upazila"
            name="upazila"
            value={values.upazila}
            onChange={(event) => updateField("upazila", event.target.value)}
            disabled={isSubmitting || !values.district}
            required
            className={selectClassName}
          >
            <option value="">
              {values.district ? "Select upazila" : "Select district first"}
            </option>
            {upazilaOptions.map((upazila) => (
              <option key={upazila.id} value={upazila.id}>
                {upazila.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="donation-hospital"
          className="text-sm font-medium text-foreground"
        >
          Hospital name <span className="text-red-600">*</span>
        </label>
        <input
          id="donation-hospital"
          name="hospitalName"
          type="text"
          value={values.hospitalName}
          onChange={(event) => updateField("hospitalName", event.target.value)}
          placeholder="e.g. Dhaka Medical College Hospital"
          maxLength={160}
          disabled={isSubmitting}
          required
          className={inputClassName}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="donation-address"
          className="text-sm font-medium text-foreground"
        >
          Full address <span className="text-red-600">*</span>
        </label>
        <textarea
          id="donation-address"
          name="address"
          value={values.address}
          onChange={(event) => updateField("address", event.target.value)}
          placeholder="House, road, area, city"
          maxLength={300}
          rows={2}
          disabled={isSubmitting}
          required
          className={textareaClassName}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <label
            htmlFor="donation-blood-group"
            className="text-sm font-medium text-foreground"
          >
            Blood group <span className="text-red-600">*</span>
          </label>
          <select
            id="donation-blood-group"
            name="bloodGroup"
            value={values.bloodGroup}
            onChange={(event) => updateField("bloodGroup", event.target.value)}
            disabled={isSubmitting}
            required
            className={selectClassName}
          >
            <option value="">Select group</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="donation-date"
            className="text-sm font-medium text-foreground"
          >
            Donation date <span className="text-red-600">*</span>
          </label>
          <input
            id="donation-date"
            name="donationDate"
            type="date"
            value={values.donationDate}
            onChange={(event) => updateField("donationDate", event.target.value)}
            disabled={isSubmitting}
            required
            className={inputClassName}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="donation-time"
            className="text-sm font-medium text-foreground"
          >
            Donation time <span className="text-red-600">*</span>
          </label>
          <input
            id="donation-time"
            name="donationTime"
            type="time"
            value={values.donationTime}
            onChange={(event) => updateField("donationTime", event.target.value)}
            disabled={isSubmitting}
            required
            className={inputClassName}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="donation-message"
          className="text-sm font-medium text-foreground"
        >
          Request message <span className="text-red-600">*</span>
        </label>
        <textarea
          id="donation-message"
          name="message"
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          placeholder="Share any important information that helps volunteers coordinate."
          maxLength={1000}
          rows={4}
          disabled={isSubmitting}
          required
          className={textareaClassName}
        />
        <p className="text-xs text-muted-foreground">Up to 1000 characters</p>
      </div>

      <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={isSubmitting}
            className={cn("h-10 rounded-xl px-4")}
          >
            Cancel
          </Button>
        ) : null}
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
