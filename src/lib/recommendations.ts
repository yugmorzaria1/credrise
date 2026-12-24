import type { Assessment, Priority, Recommendation } from '../types'
import { calculateUtilization } from './calculator'
import { utilizationPercent } from './scoring'
import { formatINR } from '../utils/format'

const ORDER: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 }
export const SUGGESTED_TARGET_PCT = 30

/** Rule-based, explainable recommendations. No guaranteed outcomes are implied. */
export function generateRecommendations(a: Assessment): Recommendation[] {
  const recs: Recommendation[] = []
  const util = utilizationPercent(a.creditLimit, a.outstanding)

  if (a.hasOverdue) {
    recs.push({
      id: 'overdue',
      title: 'Clear overdue payments first',
      explanation: 'You reported an overdue payment. Repayment history is the most important signal lenders look at.',
      priority: 'High',
      action: 'Pay the overdue amount (plus any charges) as soon as you can, then confirm the account shows as updated.',
      why: 'Past repayment behaviour, including delays, is central to how lenders assess creditworthiness.',
    })
  }
  if (a.missedPayments > 0) {
    recs.push({
      id: 'missed',
      title: 'Protect every due date from here on',
      explanation: `You reported ${a.missedPayments} missed payment${a.missedPayments > 1 ? 's' : ''} in the last 12 months.`,
      priority: a.missedPayments >= 2 || a.hasOverdue ? 'High' : 'Medium',
      action: 'Set reminders 3-5 days before each due date and build an EMI calendar listing every loan and card bill.',
      why: 'Recency and frequency of delinquency are among the factors credit bureaus consider.',
    })
  }
  if (util !== null && util > SUGGESTED_TARGET_PCT) {
    const calc = calculateUtilization({ limit: a.creditLimit, outstanding: a.outstanding, targetPct: SUGGESTED_TARGET_PCT })
    recs.push({
      id: 'utilization',
      title: 'Bring card utilization down',
      explanation: `Your utilization is ${util.toFixed(1)}% of your limit${util > 100 ? ' (over limit)' : ''}.`,
      priority: util > 50 ? 'High' : 'Medium',
      action: `Repaying about ${formatINR(calc.requiredRepayment)} would bring utilization to ${SUGGESTED_TARGET_PCT}%. Use the Utilization Planner for your own target.`,
      why: 'High debt levels relative to limits can signal repayment stress; lower balances are viewed more favorably.',
    })
  } else if (util !== null && util > 10) {
    recs.push({
      id: 'utilization-low',
      title: 'Keep utilization comfortably low',
      explanation: `Utilization is ${util.toFixed(1)}%, which is within a commonly advised range.`,
      priority: 'Low',
      action: 'Pay card bills in full where possible and avoid running balances close to the limit.',
      why: 'Debt level is a recognised factor in credit assessment.',
    })
  }
  if (a.enquiries >= 2) {
    recs.push({
      id: 'enquiries',
      title: 'Pause unnecessary credit applications',
      explanation: `You have ${a.enquiries} recent credit enquiries (last 6 months).`,
      priority: a.enquiries >= 4 ? 'High' : 'Medium',
      action: 'Apply for new credit only when genuinely needed, and compare offers without submitting multiple applications.',
      why: 'Many applications in a short time can suggest credit-seeking behaviour to lenders.',
    })
  }
  if (a.historyYears < 3) {
    recs.push({
      id: 'history',
      title: 'Let your credit history mature',
      explanation: `Your oldest account is about ${a.historyYears} year${a.historyYears === 1 ? '' : 's'} old. History takes time to build.`,
      priority: 'Low',
      action: 'Keep existing accounts in good standing. Do not open accounts just to lengthen history.',
      why: 'A longer record of on-time repayment gives lenders more evidence of reliability.',
    })
  }
  if (!a.reviewedReport) {
    recs.push({
      id: 'report',
      title: 'Review your credit report',
      explanation: 'You have not checked your credit report recently, so inaccuracies could go unnoticed.',
      priority: a.hasOverdue || a.missedPayments > 0 ? 'High' : 'Medium',
      action: 'Request your free full credit report (available once a calendar year from each bureau) and check every account. Use the Error Radar.',
      why: 'Errors in reported data flow into your score. Spotting them early lets you request a correction.',
    })
  }
  if (a.activeAccounts >= 6) {
    recs.push({
      id: 'accounts',
      title: 'Keep your accounts manageable',
      explanation: `You have ${a.activeAccounts} active credit accounts.`,
      priority: 'Low',
      action: 'Track every due date in one calendar and consider closing facilities you no longer need after clearing dues.',
      why: 'More accounts mean more due dates to manage and more chances of a slip.',
    })
  }
  if (a.hasActiveLoans && !a.missedPayments && !a.hasOverdue) {
    recs.push({
      id: 'emi',
      title: 'Automate your EMIs',
      explanation: 'Your loans are being paid on time. Automation protects that record.',
      priority: 'Low',
      action: 'Set up auto-debit with a small buffer in your account on the due date.',
      why: 'On-time repayment is the habit most directly tied to a healthy credit record.',
    })
  }
  if (!recs.length) {
    recs.push({
      id: 'maintain',
      title: 'Maintain your current habits',
      explanation: 'Nothing in your inputs raises a red flag under this model.',
      priority: 'Low',
      action: 'Keep paying on time, keep balances low and review your report once a year.',
      why: 'Consistency is what keeps a healthy profile healthy.',
    })
  }
  return recs.sort((x, y) => ORDER[x.priority] - ORDER[y.priority])
}
