"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { ErrorBanner, inputClassName, selectClassName, textareaClassName } from "@/components/dashboard/ui"
import { BLOOD_GROUPS, isBloodGroup } from "@/lib/blood-groups"
import {
  districts,
  getUpazilasByDistrict,
  isDistrictId,
  isUpazilaInDistrict,
} from "@/lib/bangladesh-geo"
import {
  URGENCY_LABELS,
  URGENCY_LEVELS,
  isUrgencyLevel,
  type UrgencyLevel,
} from "@/lib/donation-types"
import { cn } from "@/lib/utils"

export type DonationRequestFormValues = {
  recipientName: string
  bloodGroup: string
  district: string
  upazila: string
  hospitalName: string
  contactNumber: string
  neededDate: string
  urgency: UrgencyLevel
  notes: string
}

const CONTACT_PATTERN = /^\+?[0-9][0-9\s-]{7,17}$/

function createInitialValues(
  initial?: Partial<DonationRequestFormValues>
): DonationRequestFormValues {
  return {
    recipientName: initial?.recipientName ?? "",
    bloodGroup: initial?.bloodGroup ?? "",
    district: initial?.district ?? "",
    upazila: initial?.upazila ?? "",
    hospitalName: initial?.hospitalName ?? "",
    contactNumber: initial?.contactNumber ?? "",
    neededDate: initial?.neededDate ?? "",
    urgency: isUrgencyLevel(initial?.urgency) ? initial.urgency : "normal",
    notes: initial?.notes ?? "",
  }
}

function validateValues(values: DonationRequestFormValues) {
  if (!values.recipientName.trim()) {
    return "Please enter the recipient or patient name."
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
    return "Please enter the hospital or location."
  }

  if (!CONTACT_PATTERN.test(values.contactNumber.trim())) {
    return "Please enter a valid contact number."
  }

  if (!values.neededDate) {
    return "Please select the needed date."
  }

  if (!isUrgencyLevel(values.urgency)) {
    return "Please select an urgency level."
  }

  return null
}

export function DonationRequestForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
  resetOnSuccess = false,
}: {
  initialValues?: Partial<DonationRequestFormValues>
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
        ...values,
        recipientName: values.recipientName.trim(),
        hospitalName: values.hospitalName.trim(),
        contactNumber: values.contactNumber.trim(),
        notes: values.notes.trim(),
      })

      if (typeof result === "string") {
        setError(result)
        return
      }

      if (resetOnSuccess) {
        setValues(createInitialValues(initialValues))
      }
    } catch {
      setError("Unable to reach the server. Please check your connection and try again.")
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
          htmlFor="donation-recipient-name"
          className="text-sm font-medium text-foreground"
        >
          Recipient / Patient name <span className="text-red-600">*</span>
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
            htmlFor="donation-blood-group"
            className="text-sm font-medium text-foreground"
          >
            Required blood group <span className="text-red-600">*</span>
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
            <option value="">Select blood group</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="donation-urgency"
            className="text-sm font-medium text-foreground"
          >
            Urgency <span className="text-red-600">*</span>
          </label>
          <select
            id="donation-urgency"
            name="urgency"
            value={values.urgency}
            onChange={(event) =>
              updateField("urgency", event.target.value as UrgencyLevel)
            }
            disabled={isSubmitting}
            required
            className={selectClassName}
          >
            {URGENCY_LEVELS.map((urgency) => (
              <option key={urgency} value={urgency}>
                {URGENCY_LABELS[urgency]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="donation-district"
            className="text-sm font-medium text-foreground"
          >
            District <span className="text-red-600">*</span>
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
            Upazila <span className="text-red-600">*</span>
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
          Hospital / location <span className="text-red-600">*</span>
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

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="donation-contact"
            className="text-sm font-medium text-foreground"
          >
            Contact number <span className="text-red-600">*</span>
          </label>
          <input
            id="donation-contact"
            name="contactNumber"
            type="tel"
            value={values.contactNumber}
            onChange={(event) => updateField("contactNumber", event.target.value)}
            placeholder="e.g. +8801712345678"
            maxLength={18}
            disabled={isSubmitting}
            required
            className={inputClassName}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="donation-needed-date"
            className="text-sm font-medium text-foreground"
          >
            Needed date <span className="text-red-600">*</span>
          </label>
          <input
            id="donation-needed-date"
            name="neededDate"
            type="date"
            value={values.neededDate}
            onChange={(event) => updateField("neededDate", event.target.value)}
            disabled={isSubmitting}
            required
            className={inputClassName}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="donation-notes"
          className="text-sm font-medium text-foreground"
        >
          Additional notes
        </label>
        <textarea
          id="donation-notes"
          name="notes"
          value={values.notes}
          onChange={(event) => updateField("notes", event.target.value)}
          placeholder="Any additional information that helps volunteers coordinate."
          maxLength={600}
          rows={4}
          disabled={isSubmitting}
          className={textareaClassName}
        />
        <p className="text-xs text-muted-foreground">Optional · up to 600 characters</p>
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
