import { apiUrl } from "@/lib/api"
import { isBloodGroup, type BloodGroup } from "@/lib/blood-groups"

export type DonorSearchCriteria = {
  bloodGroup: BloodGroup
  district: string
  upazila: string
}

export type PublicDonor = {
  name: string
  bloodGroup: BloodGroup
  district: string
  upazila: string
  isAvailable: boolean
}

function isPublicDonor(value: unknown): value is PublicDonor {
  if (!value || typeof value !== "object") {
    return false
  }

  const donor = value as Record<string, unknown>

  return (
    typeof donor.name === "string" &&
    donor.name.trim().length > 0 &&
    isBloodGroup(donor.bloodGroup) &&
    typeof donor.district === "string" &&
    donor.district.length > 0 &&
    typeof donor.upazila === "string" &&
    donor.upazila.length > 0 &&
    typeof donor.isAvailable === "boolean"
  )
}

export async function searchPublicDonors(
  criteria: DonorSearchCriteria,
  signal?: AbortSignal
): Promise<PublicDonor[]> {
  const params = new URLSearchParams({
    bloodGroup: criteria.bloodGroup,
    district: criteria.district,
    upazila: criteria.upazila,
  })

  const response = await fetch(
    apiUrl(`/api/donors/search?${params.toString()}`),
    {
      cache: "no-store",
      signal,
    }
  )

  const payload = (await response.json().catch(() => null)) as
    | { donors?: unknown; error?: string }
    | null

  if (!response.ok) {
    throw new Error(
      payload?.error || "We couldn't search for donors right now. Please try again."
    )
  }

  if (!Array.isArray(payload?.donors)) {
    throw new Error("The server returned an unexpected response. Please try again.")
  }

  return payload.donors.filter(isPublicDonor)
}
