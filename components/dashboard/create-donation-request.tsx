"use client"

import { useRouter } from "next/navigation"

import { apiFetch } from "@/lib/api-client"
import {
  DonationRequestForm,
  type DonationRequestFormValues,
  type DonationRequestRequester,
} from "@/components/dashboard/donation-request-form"

export function CreateDonationRequest({
  defaults,
  requester,
}: {
  defaults: Partial<DonationRequestFormValues>
  requester: DonationRequestRequester
}) {
  const router = useRouter()

  async function handleCreate(values: DonationRequestFormValues) {
    const response = await apiFetch("/api/donation-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    })

    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null

    if (!response.ok) {
      return payload?.error ?? "Unable to create the donation request. Please try again."
    }

    router.push("/dashboard/donor/my-donation-requests?created=1")
    router.refresh()
    return null
  }

  return (
    <DonationRequestForm
      initialValues={defaults}
      requester={requester}
      submitLabel="Create donation request"
      onSubmit={handleCreate}
    />
  )
}
