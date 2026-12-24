import type { Assessment } from '../types'

export interface RawAssessment {
  officialScore: string
  creditLimit: string
  outstanding: string
  missedPayments: string
  activeAccounts: string
  historyYears: string
  enquiries: string
  hasActiveLoans: boolean | null
  hasOverdue: boolean | null
  reviewedReport: boolean | null
}

export const EMPTY_RAW: RawAssessment = {
  officialScore: '', creditLimit: '', outstanding: '', missedPayments: '', activeAccounts: '',
  historyYears: '', enquiries: '', hasActiveLoans: null, hasOverdue: null, reviewedReport: null,
}

export type FieldErrors = Partial<Record<keyof RawAssessment, string>>

const MAX_MONEY = 1_000_000_000

function parseNumber(s: string): number {
  const cleaned = s.replace(/[,\s₹]/g, '')
  return cleaned === '' ? NaN : Number(cleaned)
}

function intField(raw: string, label: string, max: number, errors: FieldErrors, key: keyof RawAssessment): number {
  const n = parseNumber(raw)
  if (raw.trim() === '' || Number.isNaN(n)) errors[key] = `Enter ${label} (0 if none).`
  else if (!Number.isInteger(n)) errors[key] = 'Use a whole number.'
  else if (n < 0) errors[key] = 'Cannot be negative.'
  else if (n > max) errors[key] = `Must be ${max} or less.`
  return n
}

export function validateAssessment(raw: RawAssessment): { errors: FieldErrors; value: Assessment | null } {
  const errors: FieldErrors = {}

  let officialScore: number | null = null
  if (raw.officialScore.trim() !== '') {
    const n = parseNumber(raw.officialScore)
    if (Number.isNaN(n) || !Number.isInteger(n)) errors.officialScore = 'Enter a whole number between 300 and 900, or leave blank.'
    else if (n < 300 || n > 900) errors.officialScore = 'Official scores range from 300 to 900.'
    else officialScore = n
  }

  const money = (s: string, label: string, key: 'creditLimit' | 'outstanding') => {
    const n = parseNumber(s)
    if (s.trim() === '' || Number.isNaN(n)) errors[key] = `Enter ${label} in ₹ (0 if none).`
    else if (n < 0) errors[key] = 'Amount cannot be negative.'
    else if (n > MAX_MONEY) errors[key] = 'Amount is too large.'
    return n
  }
  const creditLimit = money(raw.creditLimit, 'your total card limit', 'creditLimit')
  const outstanding = money(raw.outstanding, 'your outstanding balance', 'outstanding')
  const missedPayments = intField(raw.missedPayments, 'missed payments', 120, errors, 'missedPayments')
  const activeAccounts = intField(raw.activeAccounts, 'active accounts', 100, errors, 'activeAccounts')
  const enquiries = intField(raw.enquiries, 'enquiries', 100, errors, 'enquiries')

  const history = parseNumber(raw.historyYears)
  if (raw.historyYears.trim() === '' || Number.isNaN(history)) errors.historyYears = 'Enter the age of your oldest account in years (0 if none).'
  else if (history < 0) errors.historyYears = 'Age cannot be negative.'
  else if (history > 80) errors.historyYears = 'Please enter a realistic age (80 years or less).'

  for (const k of ['hasActiveLoans', 'hasOverdue', 'reviewedReport'] as const)
    if (raw[k] === null) errors[k] = 'Please choose Yes or No.'

  if (Object.keys(errors).length) return { errors, value: null }
  return {
    errors,
    value: {
      officialScore, creditLimit, outstanding, missedPayments, activeAccounts, enquiries,
      historyYears: history,
      hasActiveLoans: raw.hasActiveLoans as boolean,
      hasOverdue: raw.hasOverdue as boolean,
      reviewedReport: raw.reviewedReport as boolean,
    },
  }
}

export function toRaw(a: Assessment): RawAssessment {
  return {
    officialScore: a.officialScore === null ? '' : String(a.officialScore),
    creditLimit: String(a.creditLimit), outstanding: String(a.outstanding),
    missedPayments: String(a.missedPayments), activeAccounts: String(a.activeAccounts),
    historyYears: String(a.historyYears), enquiries: String(a.enquiries),
    hasActiveLoans: a.hasActiveLoans, hasOverdue: a.hasOverdue, reviewedReport: a.reviewedReport,
  }
}
