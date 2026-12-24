import { Check, Flame } from 'lucide-react'
import { Card, PageHeader, ProgressBar } from '../components/ui'
import { HABITS } from '../data/content'
import { useLocalStorage } from '../hooks/useLocalStorage'

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d }

export function Tracker() {
  const [log, setLog] = useLocalStorage<Record<string, string[]>>('habits', {})
  const today = key(new Date())
  const todays = log[today] ?? []

  const toggle = (id: string) => setLog((l) => {
    const cur = l[today] ?? []
    return { ...l, [today]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] }
  })

  // streak: consecutive days with ≥1 habit; today may still be empty without breaking it
  let streak = 0
  for (let i = todays.length ? 0 : 1; i < 400; i++) {
    if ((log[key(daysAgo(i))] ?? []).length) streak++
    else break
  }
  const week = Array.from({ length: 7 }, (_, i) => daysAgo(6 - i)).map((d) => ({ d, n: (log[key(d)] ?? []).length }))
  const weekTotal = week.reduce((s, w) => s + w.n, 0)
  const total = Object.values(log).reduce((s, a) => s + a.length, 0)

  return (
    <div>
      <PageHeader eyebrow="Financial Behavior Streak" title="Track your habits.">
        Log the healthy actions you took today. Only log what you genuinely did. There is no reward for borrowing more.
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <h2 className="mb-4 text-xl font-extrabold">Today</h2>
          <ul className="space-y-3">
            {HABITS.map((h) => {
              const on = todays.includes(h.id)
              return (
                <li key={h.id}>
                  <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(h.id)} className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left font-extrabold transition-colors ${on ? 'border-ink bg-lime' : 'border-ink/15 hover:border-ink/50'}`}>
                    <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink ${on ? 'bg-ink text-lime' : ''}`}>{on && <Check className="h-4 w-4" aria-hidden="true" />}</span>
                    {h.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
        <div className="space-y-5">
          <Card tone="dark">
            <div className="flex items-center gap-4">
              <Flame className="h-12 w-12 text-lime" aria-hidden="true" />
              <div><p className="text-5xl font-extrabold tabular-nums">{streak}</p><p className="text-sm font-bold text-paper/70">day streak</p></div>
            </div>
          </Card>
          <Card>
            <h2 className="mb-1 text-lg font-extrabold">This week</h2>
            <p className="mb-4 text-sm text-ink/60">{weekTotal} habit{weekTotal === 1 ? '' : 's'} logged · {total} all time</p>
            <ul className="flex items-end justify-between gap-2" aria-label="Habits logged per day, last 7 days">
              {week.map(({ d, n }) => (
                <li key={key(d)} className="flex flex-1 flex-col items-center gap-1.5" aria-label={`${d.toDateString()}: ${n} of ${HABITS.length}`}>
                  <div className="flex h-28 w-full items-end rounded-xl bg-ink/10"><div className="w-full rounded-xl bg-ink transition-all duration-500" style={{ height: `${(n / HABITS.length) * 100}%` }} /></div>
                  <span className="text-xs font-bold">{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5"><ProgressBar value={todays.length} max={HABITS.length} label="Today's habit progress" /></div>
            <p className="mt-2 text-sm font-bold">{todays.length} of {HABITS.length} done today</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
