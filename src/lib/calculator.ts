export interface UtilizationInput {
  limit: number
  outstanding: number
  targetPct: number
}

export interface UtilizationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
  currentPct: number | null
  targetPct: number
  targetBalance: number
  requiredRepayment: number
  newOutstanding: number
  availableNow: number
  availableAfter: number
}

/** Utilization = outstanding / limit × 100; Target balance = limit × target%; Repayment = max(0, outstanding − target). */
export function calculateUtilization({ limit, outstanding, targetPct }: UtilizationInput): UtilizationResult {
  const errors: string[] = []
  const warnings: string[] = []
  if (!Number.isFinite(limit) || limit < 0) errors.push('Credit limit must be zero or a positive number.')
  if (!Number.isFinite(outstanding) || outstanding < 0) errors.push('Outstanding balance cannot be negative.')
  if (!Number.isFinite(targetPct) || targetPct < 0 || targetPct > 100)
    errors.push('Target utilization must be between 0% and 100%.')

  const empty: UtilizationResult = {
    valid: false, errors, warnings, currentPct: null,
    targetPct: Number.isFinite(targetPct) ? targetPct : 0,
    targetBalance: 0, requiredRepayment: 0, newOutstanding: 0, availableNow: 0, availableAfter: 0,
  }
  if (errors.length) return empty

  if (limit === 0) {
    warnings.push('A credit limit of ₹0 means utilization cannot be calculated.')
    return { ...empty, valid: false, warnings, newOutstanding: outstanding }
  }
  if (outstanding > limit) warnings.push('Outstanding balance exceeds the credit limit (over-limit).')

  const targetBalance = (limit * targetPct) / 100
  const requiredRepayment = Math.max(0, outstanding - targetBalance)
  const newOutstanding = outstanding - requiredRepayment
  return {
    valid: true, errors, warnings,
    currentPct: (outstanding / limit) * 100,
    targetPct, targetBalance, requiredRepayment, newOutstanding,
    availableNow: Math.max(0, limit - outstanding),
    availableAfter: Math.max(0, limit - newOutstanding),
  }
}
