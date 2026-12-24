import { useMemo } from 'react'
import { RotateCcw, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { Button, Card, Disclaimer, PageHeader, ProgressBar } from '../components/ui'
import { EmptyState } from '../components/EmptyState'
import { ScoreGauge } from '../components/ScoreGauge'
import { useAssessment } from '../hooks/AssessmentContext'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { DEFAULT_SIM, simulate, type SimActions } from '../lib/simulator'
import { formatINR } from '../utils/format'

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border-2 p-3.5 transition-colors ${checked ? 'border-ink bg-lime' : 'border-ink/15 hover:border-ink/40'}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-5 w-5 accent-ink" />
      <span><span className="block font-extrabold">{label}</span>{hint && <span className="block text-sm text-ink/65">{hint}</span>}</span>
    </label>
  )
}

export function Simulator() {
  const { assessment } = useAssessment()
  const [sim, setSim] = useLocalStorage<SimActions>('simulator', DEFAULT_SIM)
  const result = useMemo(() => (assessment ? simulate(assessment, sim) : null), [assessment, sim])
  if (!assessment || !result) return (<><PageHeader eyebrow="Credit Health Digital Twin" title="Simulator" /><EmptyState what="simulator" /></>)
  const patch = (p: Partial<SimActions>) => setSim((s) => ({ ...s, ...p }))
  const Icon = result.delta > 0 ? TrendingUp : result.delta < 0 ? TrendingDown : Minus

  return (
    <div>
      <PageHeader eyebrow="Credit Health Digital Twin" title="Try a change before you make it.">
        Simulate hypothetical actions. Results use the same illustrative model as your dashboard. They do not predict real CIBIL changes.
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-extrabold">Hypothetical actions</h2>
            <Button variant="secondary" className="!min-h-10 !px-4" onClick={() => setSim(DEFAULT_SIM)}><RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset</Button>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-ink/15 p-4">
              <label htmlFor="repay" className="block font-extrabold">Repay card balance: {formatINR(sim.repay)}</label>
              <input id="repay" type="range" min={0} max={Math.max(0, Math.round(assessment.outstanding))} step={Math.max(500, Math.round(assessment.outstanding / 100 / 500) * 500) || 500}
                value={Math.min(sim.repay, assessment.outstanding)} onChange={(e) => patch({ repay: Number(e.target.value) })} disabled={assessment.outstanding <= 0}
                className="mt-3 h-2 w-full cursor-pointer accent-ink" aria-valuetext={formatINR(sim.repay)} />
              <div className="mt-1 flex justify-between text-xs font-bold text-ink/50"><span>₹0</span><span>{formatINR(assessment.outstanding)} (current balance)</span></div>
              {[5000, 10000, 25000].map((n) => (
                <button key={n} type="button" onClick={() => patch({ repay: Math.min(n, assessment.outstanding) })} className="mr-2 mt-3 min-h-10 rounded-full border-2 border-ink px-4 text-sm font-bold hover:bg-ink hover:text-paper">{formatINR(n)}</button>
              ))}
            </div>
            <div className={`rounded-2xl border-2 p-4 ${sim.useTarget ? 'border-ink bg-lime' : 'border-ink/15'}`}>
              <label className="flex cursor-pointer items-center gap-3 font-extrabold">
                <input type="checkbox" checked={sim.useTarget} disabled={assessment.creditLimit <= 0} onChange={(e) => patch({ useTarget: e.target.checked })} className="h-5 w-5 accent-ink" />
                Reduce utilization to a target
              </label>
              {sim.useTarget && (
                <div className="mt-3">
                  <label htmlFor="sim-target" className="text-sm font-bold">Target: {sim.targetPct}%</label>
                  <input id="sim-target" type="range" min={0} max={100} value={sim.targetPct} onChange={(e) => patch({ targetPct: Number(e.target.value) })} className="mt-1 h-2 w-full cursor-pointer accent-ink" />
                </div>
              )}
              {assessment.creditLimit <= 0 && <p className="mt-2 text-sm text-ink/60">Needs a card limit in your assessment.</p>}
            </div>
            <Toggle checked={sim.noNewEnquiries} onChange={(v) => patch({ noNewEnquiries: v })} label="Avoid unnecessary credit applications" hint="Assumes recent enquiries are zero." />
            <Toggle checked={sim.cleanYear} onChange={(v) => patch({ cleanYear: v })} label="Maintain on-time payments" hint="Assumes no missed payments in the window." />
            <Toggle checked={sim.clearOverdue} onChange={(v) => patch({ clearOverdue: v })} label="Clear overdue payments" hint="Assumes nothing is overdue." />
            <Toggle checked={sim.fixError} onChange={(v) => patch({ fixError: v })} label="A report inaccuracy is corrected" hint="Hypothetical: one wrongly recorded missed payment removed, report reviewed." />
          </div>
        </Card>

        <div className="space-y-5">
          <Card tone="dark" className="text-center">
            <div className="grid grid-cols-2 items-center gap-2">
              <div><p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-paper/60">Baseline</p><ScoreGauge value={result.baseline} max={1000} label="Baseline illustrative score" size={150} dark /></div>
              <div><p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-lime">Simulated</p><ScoreGauge value={result.simulated} max={1000} label="Simulated illustrative score" size={150} dark /></div>
            </div>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-lime px-4 py-1.5 text-lg font-extrabold text-ink"><Icon className="h-5 w-5" aria-hidden="true" />{result.delta > 0 ? '+' : ''}{result.delta} points</p>
            <p className="mt-3 text-sm font-semibold" role="status">{result.summary}</p>
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-extrabold">Component changes</h2>
            <ul className="space-y-4">
              {result.componentDeltas.map((c) => (
                <li key={c.key}>
                  <div className="mb-1 flex justify-between gap-2 text-sm font-bold"><span>{c.label}</span><span>{c.before.toFixed(0)} → {c.after.toFixed(0)} ({c.diffPoints > 0 ? '+' : ''}{c.diffPoints} pts)</span></div>
                  <ProgressBar value={c.after} label={`${c.label} simulated rating`} height="h-2.5" />
                </li>
              ))}
            </ul>
            <h3 className="mb-2 mt-6 font-extrabold">Explanation</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink/80">{result.explanation.map((e) => <li key={e}>{e}</li>)}</ul>
          </Card>
        </div>
      </div>
      <div className="mt-8"><Disclaimer /></div>
    </div>
  )
}
