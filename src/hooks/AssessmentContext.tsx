import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Assessment, ScoreResult } from '../types'
import { useLocalStorage } from './useLocalStorage'
import { computeScore } from '../lib/scoring'
import { clearAll } from '../lib/storage'

interface Ctx {
  assessment: Assessment | null
  score: ScoreResult | null
  setAssessment: (a: Assessment) => void
  resetAll: () => void
}
const AssessmentCtx = createContext<Ctx | null>(null)

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [assessment, set] = useLocalStorage<Assessment | null>('assessment', null)
  const score = useMemo(() => (assessment ? computeScore(assessment) : null), [assessment])
  const value = useMemo<Ctx>(
    () => ({
      assessment,
      score,
      setAssessment: (a) => set(a),
      resetAll: () => {
        clearAll()
        window.location.hash = ''
        window.location.reload()
      },
    }),
    [assessment, score, set],
  )
  return <AssessmentCtx.Provider value={value}>{children}</AssessmentCtx.Provider>
}

export function useAssessment(): Ctx {
  const c = useContext(AssessmentCtx)
  if (!c) throw new Error('useAssessment must be used inside AssessmentProvider')
  return c
}
