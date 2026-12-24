import type { Assessment } from '../types'

export const SAMPLE_ASSESSMENT: Assessment = {
  officialScore: null,
  creditLimit: 200000,
  outstanding: 120000,
  missedPayments: 1,
  activeAccounts: 3,
  historyYears: 3.5,
  enquiries: 3,
  hasActiveLoans: true,
  hasOverdue: false,
  reviewedReport: false,
}

export const RADAR_ITEMS = [
  { id: 'unknown-loan', title: 'Unknown loan or card account', hint: 'An account listed that you never opened. It could be an error or a sign of identity misuse.' },
  { id: 'wrong-balance', title: 'Incorrect outstanding balance', hint: 'A balance that does not match your latest statement.' },
  { id: 'wrong-missed', title: 'Incorrect missed-payment record', hint: 'A late or missed payment you believe you paid on time.' },
  { id: 'duplicate', title: 'Duplicate account', hint: 'The same loan or card appearing more than once.' },
  { id: 'personal-info', title: 'Incorrect personal information', hint: 'Wrong name, date of birth, PAN, address or contact details.' },
  { id: 'unauthorized-enquiry', title: 'Unrecognised credit enquiry', hint: 'An enquiry from a lender you never applied to.' },
] as const

export const HABITS = [
  { id: 'emi', label: 'Paid EMI on time' },
  { id: 'card', label: 'Paid credit card bill on time' },
  { id: 'report', label: 'Reviewed credit report' },
  { id: 'util', label: 'Kept credit utilization low' },
  { id: 'apps', label: 'Avoided unnecessary credit applications' },
] as const

export const SOURCES = [
  { label: 'RBI, Financial Awareness Messages (FAME), 4th ed., Feb 2024 (Message 3: Credit Scores)', url: 'https://www.rbi.org.in/CommonPerson/images/FAME202426022024.pdf' },
  { label: 'Lok Sabha Unstarred Question 4854, 23 Mar 2026, Transparency in Calculation of CIBIL Score (Ministry of Finance)', url: 'https://sansad.in/getFile/loksabhaquestions/annex/187/AU4854_wsWUy2.pdf?source=pqals' },
  { label: 'TransUnion CIBIL, FAQs', url: 'https://www.cibil.com/frequent-queries' },
  { label: 'TransUnion CIBIL, FAQ brochure', url: 'https://www.cibil.com/faq-brochure' },
] as const
