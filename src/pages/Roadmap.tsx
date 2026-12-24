import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { Card, PageHeader, ProgressBar, Disclaimer } from '../components/ui'
import { EmptyState } from '../components/EmptyState'
import { useAssessment } from '../hooks/AssessmentContext'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { buildRoadmap } from '../lib/roadmap'

const PHASES = [{ p: 30, title: 'First 30 days', sub: 'Stabilise' }, { p: 60, title: 'Days 31-60', sub: 'Build consistency' }, { p: 90, title: 'Days 61-90', sub: 'Review & sustain' }] as const

export function Roadmap() {
  const { assessment } = useAssessment()
  const [done, setDone] = useLocalStorage<string[]>('roadmap', [])
  const tasks = useMemo(() => (assessment ? buildRoadmap(assessment) : []), [assessment])
  if (!assessment) return (<><PageHeader eyebrow="Credit Recovery Roadmap" title="30/60/90-day roadmap" /><EmptyState what="roadmap" /></>)

  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]))
  const completed = tasks.filter((t) => done.includes(t.id)).length
  const pct = tasks.length ? (completed / tasks.length) * 100 : 0

  return (
    <div>
      <PageHeader eyebrow="Credit Recovery Roadmap" title="Your 90-day plan.">
        Tasks are personalised from your assessment. Progress is saved on this device.
      </PageHeader>
      <Card tone="dark" className="mb-8">
        <div className="mb-3 flex items-end justify-between"><p className="text-xl font-extrabold">Overall progress</p><p className="text-4xl font-extrabold tabular-nums text-lime">{Math.round(pct)}%</p></div>
        <ProgressBar value={pct} label="Roadmap completion" tone="lime" height="h-4" />
        <p className="mt-3 text-sm text-paper/70">{completed} of {tasks.length} tasks completed</p>
      </Card>
      <div className="grid gap-5 lg:grid-cols-3">
        {PHASES.map(({ p, title, sub }) => {
          const list = tasks.filter((t) => t.phase === p)
          const n = list.filter((t) => done.includes(t.id)).length
          return (
            <Card key={p} className="!p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink/50">{sub}</p>
              <h2 className="text-2xl font-extrabold">{title}</h2>
              <div className="my-3"><ProgressBar value={n} max={list.length} label={`${title} progress`} height="h-2" /></div>
              <ul className="space-y-2.5">
                {list.map((t) => {
                  const on = done.includes(t.id)
                  return (
                    <li key={t.id}>
                      <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(t.id)} className={`flex min-h-14 w-full items-start gap-3 rounded-2xl border-2 p-3 text-left transition-colors ${on ? 'border-ink bg-lime' : 'border-ink/15 hover:border-ink/50'}`}>
                        <motion.span animate={{ scale: on ? [1, 1.25, 1] : 1 }} className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink ${on ? 'bg-ink text-lime' : ''}`}>{on && <Check className="h-4 w-4" aria-hidden="true" />}</motion.span>
                        <span><span className={`block font-extrabold ${on ? 'line-through decoration-2' : ''}`}>{t.title}</span><span className="block text-sm text-ink/70">{t.detail}</span></span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Card>
          )
        })}
      </div>
      <p className="mt-6 text-sm text-ink/60">The roadmap is a suggested habit plan. It does not guarantee any change in your actual credit score.</p>
      <div className="mt-6"><Disclaimer compact /></div>
    </div>
  )
}
