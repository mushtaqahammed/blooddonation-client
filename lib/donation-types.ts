export const DONATION_STATUSES = ["inprogress", "done", "canceled"] as const

export type DonationStatus = (typeof DONATION_STATUSES)[number]

export const DONATION_STATUS_LABELS: Record<DonationStatus, string> = {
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
  donorId: string
  donorName: string
  donorEmail: string
  recipientName: string
  bloodGroup: string
  district: string
  upazila: string
  hospitalName: string
  contactNumber: string
  neededDate: string
  urgency: UrgencyLevel
  notes: string
  status: DonationStatus
  createdAt: string
  updatedAt: string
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
    maximumFractionDigits: 0,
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
