export const DONATION_STATUSES = [
  "pending",
  "inprogress",
  "done",
  "canceled",
] as const

export type DonationStatus = (typeof DONATION_STATUSES)[number]

export const DONATION_STATUS_LABELS: Record<DonationStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
}

export const URGENCY_LEVELS = ["normal", "urgent", "critical"] as const

export type UrgencyLevel = (typeof URGENCY_LEVELS)[number]

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  normal: "Normal",
  urgent: "Urgent",
  critical: "Critical",
}

export type DonationRequest = {
  id: string
  donorId?: string
  donorName: string
  donorEmail?: string
  recipientName: string
  bloodGroup: string
  district: string
  upazila: string
  hospitalName: string
  address: string
  donationDate: string
  donationTime: string
  message: string
  contactNumber?: string
  urgency: UrgencyLevel
  status: DonationStatus
  createdAt: string
  updatedAt: string
}

export type DonationPagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type FundingRecord = {
  id: string
  title: string
  amount: number
  receivedDate: string
  note: string
  createdByName: string
  createdAt: string
  updatedAt: string
}

export function isDonationStatus(value: unknown): value is DonationStatus {
  return (
    typeof value === "string" &&
    (DONATION_STATUSES as readonly string[]).includes(value)
  )
}

export function isUrgencyLevel(value: unknown): value is UrgencyLevel {
  return (
    typeof value === "string" &&
    (URGENCY_LEVELS as readonly string[]).includes(value)
  )
}

export function formatCurrency(amount: number) {
  return `৳${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(amount)}`
}

export function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date)
}

export function formatTime(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value)

  if (!match) {
    return value
  }

  const hours = Number(match[1])
  const minutes = match[2]
  const period = hours >= 12 ? "PM" : "AM"
  const displayHour = hours % 12 || 12

  return `${displayHour}:${minutes} ${period}`
}
