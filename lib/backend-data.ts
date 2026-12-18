import type { AdminStats, DonorStats, OverviewStats } from "@/lib/api-types"
import {
  fetchBackendWithSession,
  fetchPublicBackend,
} from "@/lib/backend-fetch"
import type { DonationRequest } from "@/lib/donation-types"

export async function getAdminStats(): Promise<AdminStats> {
  const payload = await fetchBackendWithSession<{ stats: AdminStats }>(
    "/api/dashboard/admin"
  )
  return payload.stats
}

export async function getOverviewStats(): Promise<OverviewStats> {
  const payload = await fetchBackendWithSession<{ stats: OverviewStats }>(
    "/api/dashboard/overview"
  )
  return payload.stats
}

export async function getDonorStats(): Promise<DonorStats> {
  const payload = await fetchBackendWithSession<{ stats: DonorStats }>(
    "/api/dashboard/donor"
  )
  return payload.stats
}

export async function getDonationRequestById(
  id: string
): Promise<DonationRequest> {
  const payload = await fetchBackendWithSession<{ request: DonationRequest }>(
    `/api/donation-requests/${encodeURIComponent(id)}`
  )
  return payload.request
}

export async function listPublicActiveRequests(): Promise<DonationRequest[]> {
  const payload = await fetchPublicBackend<{ requests: DonationRequest[] }>(
    "/api/donation-requests/public?limit=24"
  )
  return payload.requests ?? []
}
