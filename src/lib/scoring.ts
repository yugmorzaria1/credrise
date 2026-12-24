/**
 * CredRise Illustrative Credit Health Score: transparent, deterministic, rule-based.
 *
 * NOT an official CIBIL or credit-bureau score. Weights below are proposed for this
 * demonstration only. Bureau methodologies are proprietary (see README / sources).
 * The dashboard, recommendations and simulator ALL call `computeScore`, one model.
 */
import type { Assessment, Band, ComponentKey, ComponentResult, Rating, ScoreResult } from '../types'
import { clamp, interpolate } from '../utils/format'

export const WEIGHTS: Record<ComponentKey, number> = {
  payment: 0.4,
  utilization: 0.25,
  history: 0.15,
  enquiries: 0.1,
  management: 0.1,
}

export const COMPONENT_LABELS: Record<ComponentKey, string> = {
  payment: 'Payment Behavior',
  utilization: 'Credit Utilization',
  history: 'Credit History Length',
  enquiries: 'Recent Credit Enquiries',
  management: 'Account Management & Monitoring',
}

export const COMPONENT_ORDER: ComponentKey[] = ['payment', 'utilization', 'history', 'enquiries', 'management']
export const MAX_SCORE = 1000
export const NEUTRAL_RATING = 55 // used when an input is missing

/** Component rating (0-100) by missed payments in last 12 months: 0,1,2,3,4,5+ */
const MISSED_TABLE = [100, 70, 50, 35, 22, 12] as const
const OVERDUE_PENALTY = 30

const UTILIZATION_ANCHORS = [
  [0, 100], [10, 100], [30, 80], [50, 55], [75, 30], [100, 10], [150, 0],
] as const
const HISTORY_ANCHORS = [[0, 15], [1, 30], [3, 55], [5, 75], [8, 90], [12, 100]] as const
const ENQUIRY_ANCHORS = [[0, 100], [1, 90], [2, 75], [3, 55], [4, 40], [5, 25], [6, 10]] as const
const ACCOUNT_ANCHORS = [[0, 15], [1, 45], [2, 60], [3, 60], [4, 55], [5, 45], [6, 35], [7, 25]] as const
const REPORT_REVIEW_POINTS = 40

interface Clean {
  limit: number
  outstanding: number
  missed: number
  accounts: number
  historyYears: number | null
  enquiries: number
  overdue: boolean
  reviewed: boolean
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** Defensive sanitising: negative/NaN values never crash the model. */
export function sanitize(a: Assessment): Clean {
  return {
    limit: Math.max(0, num(a.creditLimit) ?? 0),
    outstanding: Math.max(0, num(a.outstanding) ?? 0),
    missed: Math.floor(Math.max(0, num(a.missedPayments) ?? 0)),
    accounts: Math.floor(Math.max(0, num(a.activeAccounts) ?? 0)),
    historyYears: num(a.historyYears) === null ? null : Math.max(0, num(a.historyYears) as number),
    enquiries: Math.floor(Math.max(0, num(a.enquiries) ?? 0)),
    overdue: !!a.hasOverdue,
    reviewed: !!a.reviewedReport,
  }
}

export const ratingFor = (score: number): Rating =>
  score >= 80 ? 'Strong' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Weak'

export const bandFor = (total: number): Band =>
  total >= 800 ? 'Excellent' : total >= 650 ? 'Good' : total >= 500 ? 'Fair' : total >= 350 ? 'Needs attention' : 'At risk'

export function utilizationPercent(limit: number, outstanding: number): number | null {
  if (!Number.isFinite(limit) || !Number.isFinite(outstanding) || limit <= 0) return null
  return (Math.max(0, outstanding) / limit) * 100
}

function build(key: ComponentKey, score: number, note: string, estimated = false): ComponentResult {
  const s = clamp(score, 0, 100)
  const weight = WEIGHTS[key]
  return {
    key,
    label: COMPONENT_LABELS[key],
    weight,
    score: Math.round(s * 10) / 10,
    points: Math.round(s * weight * 10 * 10) / 10,
    maxPoints: weight * MAX_SCORE,
    rating: ratingFor(s),
    note,
    estimated,
  }
}

export function computeScore(input: Assessment): ScoreResult {
  const c = sanitize(input)

  // 1. Payment behavior (40%)
  let pay: number = MISSED_TABLE[Math.min(c.missed, MISSED_TABLE.length - 1)]
  if (c.overdue) pay = Math.max(0, pay - OVERDUE_PENALTY)
  const payNote = c.overdue
    ? 'An overdue payment is the heaviest single negative in this model.'
    : c.missed === 0
      ? 'No missed payments in the last 12 months.'
      : `${c.missed} missed payment${c.missed > 1 ? 's' : ''} in the last 12 months.`

  // 2. Utilization (25%)
  const util = utilizationPercent(c.limit, c.outstanding)
  const utilization =
    util === null
      ? build('utilization', NEUTRAL_RATING, 'No credit-card limit entered, so a neutral rating is used.', true)
      : build(
          'utilization',
          interpolate(UTILIZATION_ANCHORS, util),
          util <= 30
            ? `Utilization of ${util.toFixed(1)}% is within the commonly advised range.`
            : `Utilization of ${util.toFixed(1)}% is high; lower balances improve this component.`,
        )

  // 3. History (15%)
  const history =
    c.historyYears === null
      ? build('history', NEUTRAL_RATING, 'Account age not provided, so a neutral rating is used.', true)
      : build(
          'history',
          interpolate(HISTORY_ANCHORS, c.historyYears),
          c.historyYears >= 5
            ? 'A long history of managed credit is rated favorably.'
            : 'History builds with time; keep existing accounts in good standing.',
        )

  // 4. Enquiries (10%)
  const enquiries = build(
    'enquiries',
    interpolate(ENQUIRY_ANCHORS, c.enquiries),
    c.enquiries === 0 ? 'No recent enquiries.' : `${c.enquiries} recent enquir${c.enquiries > 1 ? 'ies' : 'y'} in 6 months.`,
  )

  // 5. Account management & monitoring (10%)
  const accountPts = interpolate(ACCOUNT_ANCHORS, c.accounts) * ((100 - REPORT_REVIEW_POINTS) / 60)
  const management = build(
    'management',
    Math.min(100 - REPORT_REVIEW_POINTS, accountPts) + (c.reviewed ? REPORT_REVIEW_POINTS : 0),
    c.reviewed
      ? 'You review your credit report and keep a manageable number of accounts.'
      : 'Reviewing your credit report regularly strengthens this component.',
  )

  const components: Record<ComponentKey, ComponentResult> = {
    payment: build('payment', pay, payNote),
    utilization,
    history,
    enquiries,
    management,
  }
  const total = Math.round(COMPONENT_ORDER.reduce((s, k) => s + components[k].points, 0))
  return { total, band: bandFor(total), utilizationPct: util, components }
}

export const SCORE_DISCLAIMER =
  "This score is a demonstration of credit-health assessment. It does not reproduce CIBIL or any other credit bureau's scoring model. Actual credit scores depend on proprietary bureau methodologies and lender-reported information."
