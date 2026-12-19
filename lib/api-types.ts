import type { DonationRequest, DonationStatus } from "@/lib/donation-types"
import type { UserRole, UserStatus } from "@/lib/roles"

export type SessionUser = {
  id: string
  name: string
  email: string
  image: string | null
  role: string
  status: string
  bloodGroup: string
  district: string
  upazila: string
}

export type ManagedUser = {
  id: string
  name: string
  email: string
  image: string | null
  role: UserRole | "unknown"
  status: UserStatus
  bloodGroup: string
  district: string
  upazila: string
  createdAt: string
}

export type UserPagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type OverviewStats = {
  totalUsers: number
  totalDonors: number
  totalVolunteers: number
  totalAdmins: number
  totalRequests: number
  pendingRequests: number
  inProgressRequests: number
  completedRequests: number
  canceledRequests: number
  totalFunding: number
  totalFundingRecords: number
  statusCounts: Record<DonationStatus, number>
  monthlyRequests: { label: string; count: number }[]
  bloodGroupCounts: { bloodGroup: string; count: number }[]
}

export type AdminStats = {
  totalUsers: number
  totalDonors: number
  totalFunding: number
  totalFundingRecords: number
  totalRequests: number
}

export type DonorStats = {
  total: number
  pending: number
  inprogress: number
  done: number
  canceled: number
  recentRequests: DonationRequest[]
}
