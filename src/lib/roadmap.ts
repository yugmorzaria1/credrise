import type { Assessment, RoadmapTask } from '../types'
import { utilizationPercent } from './scoring'
import { calculateUtilization } from './calculator'
import { formatINR } from '../utils/format'

/** Builds a personalised 30/60/90-day plan from the assessment. Task ids are stable for persistence. */
export function buildRoadmap(a: Assessment): RoadmapTask[] {
  const t: RoadmapTask[] = []
  const util = utilizationPercent(a.creditLimit, a.outstanding)
  const calc = calculateUtilization({ limit: a.creditLimit, outstanding: a.outstanding, targetPct: 30 })

  // Days 1-30
  if (a.hasOverdue)
    t.push({ id: 'p30-overdue', phase: 30, title: 'Resolve overdue dues', detail: 'Pay every overdue amount and keep the payment receipts.' })
  if (!a.reviewedReport)
    t.push({ id: 'p30-report', phase: 30, title: 'Get and review your credit report', detail: 'Request your free full credit report and check each account against your records.' })
  t.push({ id: 'p30-reminders', phase: 30, title: 'Set payment reminders', detail: 'Calendar alerts 3-5 days before every EMI and card due date.' })
  if (a.hasActiveLoans)
    t.push({ id: 'p30-emi', phase: 30, title: 'Create an EMI calendar', detail: 'List each loan, EMI amount and due date in one place.' })
  t.push({
    id: 'p30-target',
    phase: 30,
    title: 'Set a utilization target',
    detail: util !== null ? `You are at ${util.toFixed(1)}%. Choose a target (30% is a common starting point).` : 'Choose a target balance as a share of your card limit.',
  })

  // Days 31-60
  t.push({ id: 'p60-consistency', phase: 60, title: 'Maintain payment consistency', detail: 'Pay every bill on or before the due date this month.' })
  if (util !== null && calc.requiredRepayment > 0)
    t.push({ id: 'p60-reduce', phase: 60, title: `Reduce balances by ${formatINR(calc.requiredRepayment)}`, detail: 'Repay in instalments if needed to reach your target utilization.' })
  else
    t.push({ id: 'p60-balances', phase: 60, title: 'Keep balances low', detail: 'Avoid letting card balances drift upward.' })
  t.push({ id: 'p60-apps', phase: 60, title: 'Avoid unnecessary applications', detail: 'Apply for credit only when you genuinely need it.' })
  if (a.missedPayments > 0)
    t.push({ id: 'p60-autopay', phase: 60, title: 'Enable auto-debit for key dues', detail: 'Reduces the chance of another missed payment.' })

  // Days 61-90
  t.push({ id: 'p90-review', phase: 90, title: 'Review credit report updates', detail: 'Check that repayments and balances are reflected as expected.' })
  t.push({ id: 'p90-progress', phase: 90, title: 'Evaluate your progress', detail: 'Re-run the CredRise assessment and compare your indicators.' })
  t.push({ id: 'p90-habits', phase: 90, title: 'Continue responsible credit habits', detail: 'Keep reminders, low balances and on-time payments going.' })
  return t
}
