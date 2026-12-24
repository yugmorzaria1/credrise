import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Card, Disclaimer, PageHeader, ProgressBar } from '../components/ui'
import { calculateUtilization } from '../lib/calculator'
import { useAssessment } from '../hooks/AssessmentContext'
import { formatINR, formatPct } from '../utils/format'
import { useCountUp } from '../hooks/useCountUp'

const toNum = (s: string) => (s.trim() === '' ? NaN : Number(s.replace(/[,₹\s]/g, '')))

function Stat({ label, value, tone = 'light' }: { label: string; value: string; tone?: 'light' | 'dark' | 'lime' }) {
  return (
    <Card tone={tone} className="!p-5">
      <p className="text-xs font-extrabold uppercase tracking-wider opacity-60">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tabular-nums tracking-tight">{value}</p>
    </Card>
  )
}

function Meter({ label, pct, targetPct }: { label: string; pct: number | null; targetPct?: number }) {
  const shown = pct === null ? 0 : Math.min(100, pct)
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm font-bold"><span>{label}</span><span>{formatPct(pct)}</span></div>
      <div className="relative">
        <ProgressBar value={shown} label={`${label} utilization`} height="h-5" />
        {targetPct !== undefined && (
          <div className="absolute -top-1.5 h-8 w-1 rounded bg-ink" style={{ left: `calc(${targetPct}% - 2px)` }} aria-hidden="true">
            <span className="absolute left-1/2 top-9 -translate-x-1/2 whitespace-nowrap text-[11px] font-extrabold">target</span>
          </div>
        )}
      </div>
    </div>
  )
}

export function Calculator() {
  const { assessment } = useAssessment()
  const [limit, setLimit] = useState(assessment ? String(assessment.creditLimit) : '200000')
  const [out, setOut] = useState(assessment ? String(assessment.outstanding) : '120000')
  const [target, setTarget] = useState('30')

  const r = useMemo(() => calculateUtilization({ limit: toNum(limit), outstanding: toNum(out), targetPct: toNum(target) }), [limit, out, target])
  const repay = useCountUp(r.valid ? r.requiredRepayment : 0)
  const inputs: [string, string, (v: string) => void, string, string?][] = [
    ['Total credit limit', limit, setLimit, 'limit', '₹'],
    ['Outstanding balance', out, setOut, 'out', '₹'],
    ['Target utilization', target, setTarget, 'target', '%'],
  ]

  return (
    <div>
      <PageHeader eyebrow="Smart Utilization Planner" title="How much to repay to hit your target?">
        Utilization = outstanding ÷ limit × 100. Try different targets to see the repayment required.
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <div className="space-y-5">
            {inputs.map(([label, val, set, id, unit]) => (
              <div key={id}>
                <label htmlFor={id} className="mb-1.5 block font-extrabold">{label}</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-ink/60">{unit === '₹' ? '₹' : ''}</span>
                  <input id={id} inputMode="decimal" value={val} onChange={(e) => set(e.target.value)} className={`min-h-12 w-full rounded-2xl border-2 border-ink/20 bg-paper text-lg font-semibold outline-none focus:border-ink ${unit === '₹' ? 'pl-9 pr-4' : 'pl-4 pr-10'}`} />
                  {unit === '%' && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-bold text-ink/60">%</span>}
                </div>
              </div>
            ))}
            <div>
              <label htmlFor="target-range" className="sr-only">Target utilization slider</label>
              <input id="target-range" type="range" min={0} max={100} step={1} value={Number.isFinite(toNum(target)) ? Math.min(100, Math.max(0, toNum(target))) : 0} onChange={(e) => setTarget(e.target.value)} className="h-2 w-full cursor-pointer accent-ink" />
              <div className="mt-1 flex justify-between text-xs font-bold text-ink/50"><span>0%</span><span>30% common reference</span><span>100%</span></div>
            </div>
          </div>
          {(r.errors.length > 0 || r.warnings.length > 0) && (
            <ul role="alert" className="mt-5 space-y-2">
              {[...r.errors, ...r.warnings].map((m) => <li key={m} className="rounded-xl bg-lime p-3 text-sm font-bold">{m}</li>)}
            </ul>
          )}
        </Card>

        <div className="space-y-5">
          {r.valid ? (
            <>
              <Card tone="dark">
                <p className="text-xs font-extrabold uppercase tracking-wider text-lime">Required repayment</p>
                <p className="mt-1 text-5xl font-extrabold tabular-nums tracking-tight sm:text-6xl" aria-live="polite" aria-label={formatINR(r.requiredRepayment)}>{formatINR(repay)}</p>
                <p className="mt-2 text-paper/70">{r.requiredRepayment === 0 ? 'You are already at or below your target.' : `to bring utilization from ${formatPct(r.currentPct)} to ${formatPct(r.targetPct)}.`}</p>
              </Card>
              <div className="grid grid-cols-2 gap-4">
                <Stat label="Current utilization" value={formatPct(r.currentPct)} />
                <Stat label="Target utilization" value={formatPct(r.targetPct)} tone="lime" />
                <Stat label="Available credit now" value={formatINR(r.availableNow)} />
                <Stat label="Available after" value={formatINR(r.availableAfter)} />
              </div>
              <Card>
                <h2 className="mb-5 flex items-center gap-2 text-lg font-extrabold">Before <ArrowRight className="h-4 w-4" aria-hidden="true" /> After</h2>
                <div className="space-y-8 pb-4">
                  <Meter label="Before" pct={r.currentPct} targetPct={r.targetPct} />
                  <Meter label="After repayment" pct={(r.newOutstanding / (toNum(limit) || 1)) * 100} targetPct={r.targetPct} />
                </div>
                <motion.p key={r.requiredRepayment} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-ink/70">
                  Balance {formatINR(toNum(out))} → {formatINR(r.newOutstanding)}. Target balance: {formatINR(r.targetBalance)}.
                </motion.p>
              </Card>
            </>
          ) : (
            <Card tone="lime"><p className="font-bold">Enter a valid credit limit, outstanding balance and a target between 0% and 100% to see results.</p></Card>
          )}
        </div>
      </div>
      <div className="mt-8"><Disclaimer compact /></div>
    </div>
  )
}
