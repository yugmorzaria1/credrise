export interface Assessment {
  /** Optional official bureau score (300-900). Never used by the illustrative model. */
  officialScore: number | null
  creditLimit: number
  outstanding: number
  missedPayments: number
  activeAccounts: number
  historyYears: number
  enquiries: number
  hasActiveLoans: boolean
  hasOverdue: boolean
  reviewedReport: boolean
}

export type ComponentKey = 'payment' | 'utilization' | 'history' | 'enquiries' | 'management'
export type Rating = 'Strong' | 'Good' | 'Fair' | 'Weak'
export type Band = 'Excellent' | 'Good' | 'Fair' | 'Needs attention' | 'At risk'
export type Priority = 'High' | 'Medium' | 'Low'

export interface ComponentResult {
  key: ComponentKey
  label: string
  weight: number
  /** 0-100 component rating */
  score: number
  /** contribution to the 0-1000 total */
  points: number
  maxPoints: number
  rating: Rating
  note: string
  /** true when the input was missing and a neutral value was used */
  estimated: boolean
}

export interface ScoreResult {
  total: number
  band: Band
  utilizationPct: number | null
  components: Record<ComponentKey, ComponentResult>
}

export interface Recommendation {
  id: string
  title: string
  explanation: string
  priority: Priority
  action: string
  why: string
}

export interface RoadmapTask {
  id: string
  phase: 30 | 60 | 90
  title: string
  detail: string
}
