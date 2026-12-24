import { describe, expect, it } from 'vitest'
import { calculateUtilization } from './calculator'
import { computeScore, WEIGHTS } from './scoring'
import { applyActions, DEFAULT_SIM, simulate } from './simulator'
import { generateRecommendations } from './recommendations'
import { buildRoadmap } from './roadmap'
import { EMPTY_RAW, toRaw, validateAssessment } from './validation'
import { SAMPLE_ASSESSMENT } from '../data/content'
import type { Assessment } from '../types'

const ideal: Assessment = {
  officialScore: null, creditLimit: 100000, outstanding: 5000, missedPayments: 0, activeAccounts: 2,
  historyYears: 12, enquiries: 0, hasActiveLoans: false, hasOverdue: false, reviewedReport: true,
}

describe('calculator', () => {
  it('computes utilization, target balance and repayment', () => {
    const r = calculateUtilization({ limit: 100000, outstanding: 80000, targetPct: 30 })
    expect(r.currentPct).toBe(80)
    expect(r.targetBalance).toBe(30000)
    expect(r.requiredRepayment).toBe(50000)
    expect(r.availableNow).toBe(20000)
    expect(r.availableAfter).toBe(70000)
  })
  it('needs no repayment when already under target', () => {
    expect(calculateUtilization({ limit: 100000, outstanding: 10000, targetPct: 30 }).requiredRepayment).toBe(0)
  })
  it('handles zero limit, negatives, bad targets and over-limit', () => {
    expect(calculateUtilization({ limit: 0, outstanding: 500, targetPct: 30 }).currentPct).toBeNull()
    expect(calculateUtilization({ limit: 1000, outstanding: -1, targetPct: 30 }).valid).toBe(false)
    expect(calculateUtilization({ limit: 1000, outstanding: 100, targetPct: 120 }).valid).toBe(false)
    const over = calculateUtilization({ limit: 1000, outstanding: 1500, targetPct: 30 })
    expect(over.currentPct).toBe(150)
    expect(over.warnings.length).toBe(1)
    expect(over.requiredRepayment).toBe(1200)
  })
})

describe('scoring', () => {
  it('weights sum to 1', () => {
    expect(Object.values(WEIGHTS).reduce((a, b) => a + b, 0)).toBeCloseTo(1)
  })
  it('stays within 0–1000 and is deterministic', () => {
    const a = computeScore(ideal)
    expect(a.total).toBe(computeScore(ideal).total)
    expect(a.total).toBeGreaterThan(900)
    const worst = computeScore({ ...ideal, outstanding: 500000, missedPayments: 9, hasOverdue: true, enquiries: 20, historyYears: 0, activeAccounts: 30, reviewedReport: false })
    expect(worst.total).toBeGreaterThanOrEqual(0)
    expect(worst.total).toBeLessThan(250)
  })
  it('penalises missed and overdue payments progressively', () => {
    const s = (m: number, o = false) => computeScore({ ...ideal, missedPayments: m, hasOverdue: o }).total
    expect(s(0)).toBeGreaterThan(s(1))
    expect(s(1)).toBeGreaterThan(s(3))
    expect(s(0)).toBeGreaterThan(s(0, true))
  })
  it('handles invalid and missing values without throwing', () => {
    const r = computeScore({ ...ideal, creditLimit: NaN, historyYears: NaN, outstanding: -5, enquiries: -2 })
    expect(Number.isFinite(r.total)).toBe(true)
    expect(r.components.utilization.estimated).toBe(true)
    expect(r.components.history.estimated).toBe(true)
  })
  it('ignores the official score', () => {
    expect(computeScore({ ...ideal, officialScore: 300 }).total).toBe(computeScore({ ...ideal, officialScore: 900 }).total)
  })
})

describe('simulator', () => {
  it('equals baseline with no actions', () => {
    const r = simulate(SAMPLE_ASSESSMENT, DEFAULT_SIM)
    expect(r.delta).toBe(0)
    expect(applyActions(SAMPLE_ASSESSMENT, DEFAULT_SIM)).toEqual(SAMPLE_ASSESSMENT)
  })
  it('repayment and target improve the indicator using the same model', () => {
    const r = simulate(SAMPLE_ASSESSMENT, { ...DEFAULT_SIM, useTarget: true, targetPct: 30 })
    expect(r.hypothetical.outstanding).toBe(60000)
    expect(r.simulated).toBe(computeScore(r.hypothetical).total)
    expect(r.delta).toBeGreaterThan(0)
    expect(r.summary).toMatch(/improved by \d+ points? under this model/)
  })
  it('never lets balance go negative and does not mutate input', () => {
    const copy = { ...SAMPLE_ASSESSMENT }
    expect(applyActions(SAMPLE_ASSESSMENT, { ...DEFAULT_SIM, repay: 9e9 }).outstanding).toBe(0)
    expect(SAMPLE_ASSESSMENT).toEqual(copy)
  })
})

describe('recommendations & roadmap', () => {
  it('generates the relevant, prioritised recommendations', () => {
    const ids = generateRecommendations({ ...SAMPLE_ASSESSMENT, hasOverdue: true }).map((r) => r.id)
    expect(ids[0]).toBe('overdue')
    expect(ids).toEqual(expect.arrayContaining(['missed', 'utilization', 'enquiries', 'report']))
  })
  it('falls back to a maintain recommendation for healthy profiles', () => {
    expect(generateRecommendations(ideal).map((r) => r.id)).toEqual(['maintain'])
  })
  it('personalises the roadmap with unique ids across all three phases', () => {
    const tasks = buildRoadmap({ ...SAMPLE_ASSESSMENT, hasOverdue: true })
    expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length)
    expect(tasks.some((t) => t.id === 'p30-overdue')).toBe(true)
    expect([30, 60, 90].every((p) => tasks.some((t) => t.phase === p))).toBe(true)
    expect(buildRoadmap(ideal).some((t) => t.id === 'p30-overdue')).toBe(false)
  })
})

describe('validation', () => {
  it('flags missing and out-of-range inputs', () => {
    const { errors, value } = validateAssessment({ ...EMPTY_RAW, officialScore: '1000' })
    expect(value).toBeNull()
    expect(errors.officialScore).toBeTruthy()
    expect(errors.creditLimit).toBeTruthy()
    expect(errors.hasOverdue).toBeTruthy()
  })
  it('accepts a valid form without an official score and round-trips', () => {
    const { value, errors } = validateAssessment(toRaw(SAMPLE_ASSESSMENT))
    expect(errors).toEqual({})
    expect(value).toEqual(SAMPLE_ASSESSMENT)
  })
  it('rejects negatives and decimals where whole numbers are required', () => {
    const base = toRaw(SAMPLE_ASSESSMENT)
    expect(validateAssessment({ ...base, outstanding: '-5' }).errors.outstanding).toBeTruthy()
    expect(validateAssessment({ ...base, missedPayments: '1.5' }).errors.missedPayments).toBeTruthy()
  })
})
