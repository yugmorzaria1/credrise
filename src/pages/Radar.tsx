import { ExternalLink, Search } from 'lucide-react'
import { Card, PageHeader } from '../components/ui'
import { RADAR_ITEMS } from '../data/content'
import { useLocalStorage } from '../hooks/useLocalStorage'

type Status = 'review' | 'ok'

const STEPS = [
  { t: 'Get your report', d: 'Request your free full credit report (including score), available once every calendar year from each credit information company. Procedures are on each bureau\'s website.' },
  { t: 'Compare with your records', d: 'Check every account, balance, payment status and enquiry against your statements.' },
  { t: 'Raise it with the lender or bureau', d: 'Ask the credit information company or the lender (credit institution) to correct the record. They must act within 30 days of your request; the bureau can only change data once the lender certifies the correction.' },
  { t: 'Escalate if unresolved', d: 'If it stays unresolved beyond 30 days, or you are unhappy with the outcome, file a complaint under the RBI Integrated Ombudsman Scheme at cms.rbi.org.in. RBI has prescribed compensation of ₹100 per day for delay beyond 30 days of filing the complaint.' },
]

export function Radar() {
  const [state, setState] = useLocalStorage<Record<string, Status | undefined>>('radar', {})
  const flagged = RADAR_ITEMS.filter((i) => state[i.id] === 'review').length
  const set = (id: string, s: Status) => setState((p) => ({ ...p, [id]: p[id] === s ? undefined : s }))

  return (
    <div>
      <PageHeader eyebrow="Credit Report Error Radar" title="Check your report for possible errors.">
        Review your credit report and mark anything that looks wrong. CredRise never claims an error exists. Only you can confirm it against your own records.
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 text-xl font-extrabold"><Search className="h-5 w-5" aria-hidden="true" /> Checklist</h2><span className="rounded-full bg-lime px-3 py-1 text-sm font-extrabold">{flagged} marked for review</span></div>
          <ul className="space-y-3">
            {RADAR_ITEMS.map((i) => (
              <li key={i.id} className={`rounded-2xl border-2 p-4 ${state[i.id] === 'review' ? 'border-ink bg-lime' : 'border-ink/15'}`}>
                <p className="font-extrabold">{i.title}</p>
                <p className="text-sm text-ink/70">{i.hint}</p>
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={i.title}>
                  <button type="button" aria-pressed={state[i.id] === 'review'} onClick={() => set(i.id, 'review')} className={`min-h-10 rounded-full border-2 border-ink px-4 text-sm font-bold ${state[i.id] === 'review' ? 'bg-ink text-paper' : 'hover:bg-ink/5'}`}>Mark for review</button>
                  <button type="button" aria-pressed={state[i.id] === 'ok'} onClick={() => set(i.id, 'ok')} className={`min-h-10 rounded-full border-2 border-ink/30 px-4 text-sm font-bold ${state[i.id] === 'ok' ? 'bg-ink text-paper' : 'hover:bg-ink/5'}`}>Looks correct</button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-5">
          <Card tone="dark">
            <h2 className="text-xl font-extrabold text-lime">How to dispute an inaccuracy</h2>
            <ol className="mt-4 space-y-4">
              {STEPS.map((s, n) => (
                <li key={s.t} className="flex gap-3"><span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime text-sm font-extrabold text-ink">{n + 1}</span><span><span className="block font-extrabold">{s.t}</span><span className="text-sm text-paper/75">{s.d}</span></span></li>
              ))}
            </ol>
          </Card>
          <Card tone="lime">
            <p className="text-sm font-semibold">Process details above come from the RBI FAME booklet (2024) and a Ministry of Finance reply in Lok Sabha (23 Mar 2026). CredRise is not a bureau and cannot file disputes for you.</p>
            <a className="mt-3 inline-flex min-h-11 items-center gap-2 font-extrabold underline" href="https://cms.rbi.org.in" target="_blank" rel="noreferrer">RBI complaint portal <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
          </Card>
        </div>
      </div>
    </div>
  )
}
