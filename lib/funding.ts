export type FundingTransaction = {
  id: string
  donorName: string
  amount: number
  currency: string
  fundingDate: string
}

export type FundingPagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type FundingSummary = {
  totalFunding: number
  totalFundingRecords: number
  verifiedOnlineFunding: number
  verifiedOnlineTransactions: number
  currency: string
}

export type FundingTransactionsPayload = {
  transactions: FundingTransaction[]
  pagination: FundingPagination
  summary: FundingSummary
}

export const FUNDING_PAGE_SIZE = 8
export const FUNDING_MIN_AMOUNT = 100
export const FUNDING_MAX_AMOUNT = 100000
export const FUNDING_QUICK_AMOUNTS = [100, 500, 1000, 2500] as const

function getCurrencyDigits(currency: string) {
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

/** Formats a funding transaction amount stored in the smallest currency unit. */
export function formatFundingAmount(amount: number, currency: string) {
  const normalizedCurrency = currency.toUpperCase()
  const fractionDigits = getCurrencyDigits(normalizedCurrency)

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(amount / 10 ** fractionDigits)
  } catch {
    return `${(amount / 10 ** fractionDigits).toFixed(fractionDigits)} ${normalizedCurrency}`
  }
}

/** Formats a user-entered major-unit amount for the Give Fund form preview. */
export function formatMajorFundingAmount(amount: number, currency = "BDT") {
  const normalizedCurrency = currency.toUpperCase()

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${amount} ${normalizedCurrency}`
  }
}

export function formatFundingDate(value: string) {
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

export type FundingAmountValidation =
  | { ok: true; amount: string; value: number }
  | { ok: false; error: string }

export function validateFundingAmount(
  rawValue: string
): FundingAmountValidation {
  const trimmed = rawValue.trim()

  if (!trimmed) {
    return { ok: false, error: "Enter a funding amount." }
  }

  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return {
      ok: false,
      error: "Enter a valid amount with up to 2 decimal places.",
    }
  }

  const value = Number(trimmed)

  if (!Number.isFinite(value) || value <= 0) {
    return { ok: false, error: "Funding amount must be greater than 0." }
  }

  if (value < FUNDING_MIN_AMOUNT) {
    return {
      ok: false,
      error: `The minimum funding amount is ${formatMajorFundingAmount(
        FUNDING_MIN_AMOUNT
      )}.`,
    }
  }

  if (value > FUNDING_MAX_AMOUNT) {
    return {
      ok: false,
      error: `The maximum funding amount is ${formatMajorFundingAmount(
        FUNDING_MAX_AMOUNT
      )}.`,
    }
  }

  return { ok: true, amount: trimmed, value }
}
