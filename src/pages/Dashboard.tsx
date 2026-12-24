import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Info, Landmark, Target } from 'lucide-react'
import { Badge, Card, Disclaimer, PageHeader, ProgressBar, btnClass } from '../components/ui'
import { ScoreGauge } from '../components/ScoreGauge'
import { EmptyState } from '../components/EmptyState'
import { useAssessment } from '../hooks/AssessmentContext'
import { COMPONENT_ORDER } from '../lib/scoring'
import { generateRecommendations } from '../lib/recommendations'
import { formatPct } from '../utils/format'
import type { Recommendation } from '../types'

function RecCard({ r }: { r: Recommendation }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-2xl border border-ink/10">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-h-14 w-full items-center gap-3 p-4 text-left">
        <Badge tone={r.priority === 'High' ? 'ink' : r.priority === 'Medium' ? 'lime' : 'outline'}>{r.priority}</Badge>
        <span className="flex-1 font-extrabold">{r.title}</span>
        <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-3 px-4 pb-4 text-sm leading-relaxed">
              <p>{r.explanation}</p>
              <p><strong>Action: </strong>{r.action}</p>
              <p className="rounded-xl bg-lime p-3"><strong>Why it matters: </strong>{r.why}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Dashboard() {
  const { assessment, score } = useAssessment()
  if (!assessment || !score) return (<><PageHeader eyebrow="Dashboard" title="Your credit health." /><EmptyState what="dashboard" /></>)

  const recs = generateRecommendations(assessment)
  const risks = COMPONENT_ORDER.map((k) => score.components[k]).filter((c) => c.score < 60).sort((a, b) => b.weight * (100 - b.score) - a.weight * (100 - a.score))

  return (
    <div>
      <PageHeader eyebrow="Dashboard" title="Your credit health.">
        A transparent, rule-based view of five areas lenders commonly look at.
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Card tone="dark" className="text-center">
          <p className="mb-4 text-sm font-extrabold uppercase tracking-wider text-lime">CredRise Illustrative Credit Health Score</p>
          <ScoreGauge value={score.total} max={1000} label="CredRise illustrative credit health score" caption={score.band} dark />
          <p className="mx-auto mt-5 max-w-sm text-xs leading-relaxed text-paper/70">CredRise Illustrative Credit Health Score: Not an official CIBIL or credit bureau score.</p>
        </Card>

        <div className="grid gap-5">
          <Card>
            <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-ink/60"><Landmark className="h-4 w-4" aria-hidden="true" /> Official score (entered by you)</div>
            {assessment.officialScore !== null ? (
              <>
                <p className="mt-2 text-5xl font-extrabold tabular-nums">{assessment.officialScore}<span className="ml-2 text-base font-bold text-ink/50">/ 900</span></p>
                <div className="mt-3"><ProgressBar value={assessment.officialScore - 300} max={600} label="Official score on the 300 to 900 scale" /></div>
                <p className="mt-3 text-xs text-ink/60">Shown separately. CredRise does not compute, change or predict this number.</p>
              </>
            ) : (
              <p className="mt-2 text-ink/70">No official score entered. That's fine. The illustrative model doesn't need one.</p>
            )}
          </Card>
          <Card tone="lime">
            <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider"><Target className="h-4 w-4" aria-hidden="true" /> Credit utilization</div>
            <p className="mt-2 text-5xl font-extrabold tabular-nums">{formatPct(score.utilizationPct)}</p>
            <p className="mt-1 text-sm font-semibold">{score.utilizationPct === null ? 'Add a card limit to calculate utilization.' : score.utilizationPct <= 30 ? 'Within a commonly advised range.' : 'Above a commonly advised 30% reference.'}</p>
            <a href="#calculator" className={`${btnClass('primary')} mt-4`}>Plan my utilization</a>
          </Card>
        </div>
      </div>

      <h2 className="mb-4 mt-12 text-3xl font-extrabold tracking-tight">Score breakdown</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COMPONENT_ORDER.map((k) => {
          const c = score.components[k]
          return (
            <Card key={k} className="!p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-extrabold leading-tight">{c.label}</h3>
                <Badge tone={c.rating === 'Strong' || c.rating === 'Good' ? 'lime' : c.rating === 'Fair' ? 'outline' : 'ink'}>{c.rating}</Badge>
              </div>
              <div className="my-3"><ProgressBar value={c.score} label={`${c.label} rating`} /></div>
              <p className="text-sm text-ink/70">{c.note}</p>
              <p className="mt-3 text-xs font-bold text-ink/50">{Math.round(c.weight * 100)}% weight · {c.points.toFixed(0)} / {c.maxPoints} pts{c.estimated ? ' · estimated' : ''}</p>
            </Card>
          )
        })}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="risks">
          <h2 id="risks" className="mb-4 text-3xl font-extrabold tracking-tight">Main risks</h2>
          {risks.length === 0 ? <Card tone="lime">No component is rated Weak or Fair. Keep your habits steady.</Card> : (
            <ul className="space-y-3">{risks.map((c) => (
              <li key={c.key} className="rounded-2xl border-2 border-ink p-4"><p className="font-extrabold">{c.label}</p><p className="mt-1 text-sm text-ink/70">{c.note}</p></li>
            ))}</ul>
          )}
        </section>
        <section aria-labelledby="recs">
          <h2 id="recs" className="mb-4 text-3xl font-extrabold tracking-tight">Priority recommendations</h2>
          <div className="space-y-3">{recs.map((r) => <RecCard key={r.id} r={r} />)}</div>
          <p className="mt-3 text-xs text-ink/60">Recommendations are guidance, not guarantees. Improvements depend on lender reporting and bureau methodology.</p>
        </section>
      </div>

      <section className="mt-12" aria-labelledby="explain">
        <h2 id="explain" className="mb-4 flex items-center gap-2 text-3xl font-extrabold tracking-tight"><Info className="h-6 w-6" aria-hidden="true" /> How the score is built</h2>
        <div className="overflow-x-auto rounded-3xl border border-ink/10">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-ink text-paper"><tr><th className="p-3">Component</th><th className="p-3">Weight</th><th className="p-3">Rating (0-100)</th><th className="p-3">Points</th></tr></thead>
            <tbody>
              {COMPONENT_ORDER.map((k) => { const c = score.components[k]; return (
                <tr key={k} className="border-t border-ink/10"><td className="p-3 font-bold">{c.label}</td><td className="p-3">{Math.round(c.weight * 100)}%</td><td className="p-3">{c.score.toFixed(0)}</td><td className="p-3">{c.points.toFixed(0)} / {c.maxPoints}</td></tr>
              )})}
              <tr className="border-t-2 border-ink bg-lime font-extrabold"><td className="p-3">Total</td><td className="p-3">100%</td><td className="p-3" /><td className="p-3">{score.total} / 1000</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink/70">Weights are proposed for this demonstration and are not official CIBIL or bureau weightings.</p>
      </section>
      <div className="mt-8"><Disclaimer /></div>
    </div>
  )
}
