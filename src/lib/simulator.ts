import type { Assessment, ComponentKey } from '../types'
import { COMPONENT_LABELS, COMPONENT_ORDER, computeScore } from './scoring'
import { formatINR } from '../utils/format'

export interface SimActions {
  repay: number
  useTarget: boolean
  targetPct: number
  noNewEnquiries: boolean
  cleanYear: boolean
  clearOverdue: boolean
  fixError: boolean
}

export const DEFAULT_SIM: SimActions = {
  repay: 0, useTarget: false, targetPct: 30, noNewEnquiries: false,
  cleanYear: false, clearOverdue: false, fixError: false,
}

/** Produces the hypothetical assessment. Pure; never mutates input. */
export function applyActions(a: Assessment, s: SimActions): Assessment {
  const next: Assessment = { ...a }
  const repay = Number.isFinite(s.repay) ? Math.max(0, s.repay) : 0
  next.outstanding = Math.max(0, a.outstanding - repay)
  if (s.useTarget && a.creditLimit > 0 && s.targetPct >= 0 && s.targetPct <= 100) {
    next.outstanding = Math.min(next.outstanding, (a.creditLimit * s.targetPct) / 100)
  }
  if (s.noNewEnquiries) next.enquiries = 0
  if (s.cleanYear) next.missedPayments = 0
  if (s.clearOverdue) next.hasOverdue = false
  if (s.fixError) {
    next.missedPayments = Math.max(0, next.missedPayments - 1)
    next.reviewedReport = true
  }
  return next
}

export interface ComponentDelta {
  key: ComponentKey
  label: string
  before: number
  after: number
  diffPoints: number
}

export interface SimulationResult {
  baseline: number
  simulated: number
  delta: number
  changed: boolean
  hypothetical: Assessment
  componentDeltas: ComponentDelta[]
  explanation: string[]
  summary: string
}

export function simulate(a: Assessment, s: SimActions): SimulationResult {
  const hypothetical = applyActions(a, s)
  const base = computeScore(a)
  const sim = computeScore(hypothetical)
  const delta = sim.total - base.total
  const componentDeltas = COMPONENT_ORDER.map((key) => ({
    key,
    label: COMPONENT_LABELS[key],
    before: base.components[key].score,
    after: sim.components[key].score,
    diffPoints: Math.round((sim.components[key].points - base.components[key].points) * 10) / 10,
  }))

  const explanation: string[] = []
  const repaid = a.outstanding - hypothetical.outstanding
  if (repaid > 0)
    explanation.push(`Balance falls by ${formatINR(repaid)}, moving utilization from ${fmt(base.utilizationPct)} to ${fmt(sim.utilizationPct)}.`)
  if (s.noNewEnquiries && a.enquiries > 0) explanation.push('Recent enquiries are assumed to be zero (hypothetical).')
  if (s.cleanYear && a.missedPayments > 0) explanation.push('A hypothetical clean payment record is assumed (no missed payments).')
  if (s.clearOverdue && a.hasOverdue) explanation.push('The overdue amount is assumed to be cleared.')
  if (s.fixError) explanation.push('One hypothetical reporting inaccuracy is corrected and the report is reviewed.')
  if (!explanation.length) explanation.push('Choose one or more hypothetical actions to see how the model responds.')

  const abs = Math.abs(delta)
  const unit = abs === 1 ? 'point' : 'points'
  const summary =
    delta > 0
      ? `Your illustrative credit-health indicator improved by ${abs} ${unit} under this model.`
      : delta < 0
        ? `Your illustrative credit-health indicator decreased by ${abs} ${unit} under this model.`
        : 'Your illustrative credit-health indicator is unchanged under this model.'
  return { baseline: base.total, simulated: sim.total, delta, changed: delta !== 0, hypothetical, componentDeltas, explanation, summary }
}

const fmt = (n: number | null) => (n === null ? 'n/a' : `${n.toFixed(1)}%`)
