export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "canceled"
  | "expired"

export type PaymentOption = {
  id: string
  name: string
  description: string
  purpose: string
  amount: number
  currency: string
}

export type PaymentRecord = {
  id: string
  optionId: string
  optionName: string
  description: string
  purpose: string
  paymentType: string
  amount: number
  currency: string
  status: PaymentStatus
  stripeSessionId: string | null
  stripePaymentIntentId: string | null
  checkoutExpiresAt: string | null
  paidAt: string | null
  expiredAt: string | null
  failedAt: string | null
  createdAt: string
  updatedAt: string
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  canceled: "Canceled",
  expired: "Expired",
}

function getCurrencyFractionDigits(currency: string) {
  try {
    return (
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency.toUpperCase(),
      }).resolvedOptions().maximumFractionDigits ?? 2
    )
  } catch {
    return 2
  }
}

/** Converts an amount stored in the smallest currency unit for display. */
export function formatPaymentAmount(amount: number, currency: string) {
  const normalizedCurrency = currency.toUpperCase()
  const fractionDigits = getCurrencyFractionDigits(normalizedCurrency)

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
    }).format(amount / 10 ** fractionDigits)
  } catch {
    return `${(amount / 10 ** fractionDigits).toFixed(fractionDigits)} ${normalizedCurrency}`
  }
}

export function formatPaymentDate(value: string | null | undefined) {
  if (!value) {
    return "—"
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

export function isStripeCheckoutUrl(value: string) {
  try {
    const url = new URL(value)

    return (
      url.protocol === "https:" &&
      (url.hostname === "stripe.com" || url.hostname.endsWith(".stripe.com"))
    )
  } catch {
    return false
  }
}
