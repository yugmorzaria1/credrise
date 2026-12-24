import { motion } from 'framer-motion'
import { ArrowRight, Calculator, ClipboardCheck, FlaskConical, Map, ScanSearch, Flame, ShieldCheck } from 'lucide-react'
import { Logo } from '../components/Logo'
import { ScoreGauge } from '../components/ScoreGauge'
import { ProgressBar, Reveal, Disclaimer, btnClass, Card } from '../components/ui'
import { computeScore, COMPONENT_ORDER } from '../lib/scoring'
import { SAMPLE_ASSESSMENT, SOURCES } from '../data/content'
import { Footer } from '../layouts/AppLayout'
import { useAssessment } from '../hooks/AssessmentContext'

const FEATURES = [
  { icon: ClipboardCheck, title: 'Credit health assessment', body: 'Ten simple inputs. No official score required.', href: '#assessment' },
  { icon: Calculator, title: 'Utilization planner', body: 'Find the exact repayment needed to hit your target.', href: '#calculator' },
  { icon: FlaskConical, title: 'Credit health simulator', body: 'Test hypothetical moves before you make them.', href: '#simulator' },
  { icon: Map, title: '30/60/90-day roadmap', body: 'A personalised plan you can tick off.', href: '#roadmap' },
  { icon: ScanSearch, title: 'Report error radar', body: 'Spot possible report inaccuracies and learn how to dispute them.', href: '#radar' },
  { icon: Flame, title: 'Habit tracker', body: 'Build consistent, healthy repayment habits.', href: '#tracker' },
]

export function Landing() {
  const { resetAll } = useAssessment()
  const sample = computeScore(SAMPLE_ASSESSMENT)
  return (
    <div>
      <section className="on-dark relative overflow-hidden bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pb-24">
          <div className="flex items-center justify-between">
            <Logo dark />
            <a href="#dashboard" className="rounded-full px-4 py-2 text-sm font-bold text-paper/80 hover:bg-paper/10">Dashboard</a>
          </div>
          <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-lime/40 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-lime">
                Credit health &amp; improvement platform
              </p>
              <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                Your Credit Score. <span className="text-lime">Your Next Move.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/75">
                Understand your credit health, discover what holds you back, and build a smarter path toward better credit.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#assessment" className={btnClass('lime') + ' !px-7 !py-3.5 !text-base'}>Analyze My Credit <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
                <a href="#how" onClick={(e) => { e.preventDefault(); document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' }) }} className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-paper/40 px-7 py-3.5 text-base font-bold text-paper hover:bg-paper hover:text-ink">
                  Explore How It Works
                </a>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="rounded-[2rem] bg-paper p-5 text-ink shadow-2xl sm:p-7" aria-label="Dashboard preview using sample data">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-extrabold">Dashboard preview</span>
                <span className="rounded-full bg-lime px-2.5 py-0.5 text-xs font-bold">Sample data</span>
              </div>
              <ScoreGauge value={sample.total} max={1000} label="Sample illustrative score" caption={sample.band} size={200} />
              <div className="mt-5 space-y-3">
                {COMPONENT_ORDER.map((k) => (
                  <div key={k}>
                    <div className="mb-1 flex justify-between text-xs font-bold"><span>{sample.components[k].label}</span><span>{sample.components[k].rating}</span></div>
                    <ProgressBar value={sample.components[k].score} label={sample.components[k].label} height="h-2" />
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6" id="how">
        <Reveal>
          <h2 className="max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">A clear plan for your credit.</h2>
          <p className="mt-4 max-w-2xl text-lg text-ink/70">
            CredRise takes a few inputs, shows where your credit health stands, explains <em>why</em> each recommendation is made, and lets you test decisions before you act on them.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <a href={f.href} className="group flex h-full flex-col rounded-3xl border border-ink/10 p-6 transition hover:-translate-y-1 hover:bg-lime">
                <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-lime"><f.icon className="h-6 w-6" aria-hidden="true" /></span>
                <h3 className="text-xl font-extrabold">{f.title}</h3>
                <p className="mt-2 text-ink/70">{f.body}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Reveal>
          <Card tone="lime" className="!p-8 sm:!p-12">
            <div className="flex items-start gap-4">
              <ShieldCheck className="mt-1 h-8 w-8 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight">What is verified, and what is illustrative</h2>
                <ul className="mt-4 grid gap-3 text-base leading-relaxed sm:grid-cols-2">
                  <li><strong>Verified:</strong> Credit scores in India are calibrated from 300 to 900 across all credit information companies (RBI, via Lok Sabha answer, 2026).</li>
                  <li><strong>Verified:</strong> Bureau scoring models are proprietary; RBI has not prescribed a methodology.</li>
                  <li><strong>Verified:</strong> You can request one free full credit report a year, and a correction request must be acted on within 30 days.</li>
                  <li><strong>Illustrative:</strong> The CredRise score, its weights, the simulator and the roadmap are product ideas, not bureau mechanisms.</li>
                </ul>
              </div>
            </div>
          </Card>
        </Reveal>
        <div className="mt-6"><Disclaimer /></div>
        <p className="mt-6 text-sm text-ink/60">
          Sources: {SOURCES.map((s, i) => (<span key={s.url}>{i > 0 && ' · '}<a className="underline" href={s.url} target="_blank" rel="noreferrer">{s.label.split(', ')[0]}{s.label.includes('FAQ') ? ' FAQs' : ''}</a></span>))}
        </p>
      </section>
      <Footer onReset={resetAll} />
    </div>
  )
}
