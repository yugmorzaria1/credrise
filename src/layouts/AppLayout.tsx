import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Logo } from '../components/Logo'
import { btnClass } from '../components/ui'
import type { RoutePath } from '../hooks/useRoute'
import { useAssessment } from '../hooks/AssessmentContext'

export const NAV: { path: RoutePath; label: string }[] = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/calculator', label: 'Utilization' },
  { path: '/simulator', label: 'Simulator' },
  { path: '/roadmap', label: 'Roadmap' },
  { path: '/radar', label: 'Error Radar' },
  { path: '/tracker', label: 'Tracker' },
]

export function AppLayout({ route, children }: { route: RoutePath; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { resetAll, assessment } = useAssessment()
  return (
    <div className="min-h-screen">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:font-bold">
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#" aria-label="CredRise home"><Logo /></a>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <a key={n.path} href={`#${n.path.slice(1)}`} aria-current={route === n.path ? 'page' : undefined}
                className={`rounded-full px-3.5 py-2 text-sm font-bold transition-colors ${route === n.path ? 'bg-ink text-paper' : 'hover:bg-lime'}`}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#assessment" className={`${btnClass('lime')} hidden md:inline-flex`}>{assessment ? 'Update assessment' : 'Analyze my credit'}</a>
            <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/5 lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav id="mobile-nav" aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-ink/10 bg-paper lg:hidden">
              <div className="mx-auto flex max-w-6xl flex-col gap-1 p-4">
                {[{ path: '/assessment' as RoutePath, label: 'Assessment' }, ...NAV].map((n) => (
                  <a key={n.path} href={`#${n.path.slice(1)}`} onClick={() => setOpen(false)} aria-current={route === n.path ? 'page' : undefined}
                    className={`min-h-12 rounded-2xl px-4 py-3 text-lg font-bold ${route === n.path ? 'bg-ink text-paper' : 'hover:bg-lime'}`}>
                    {n.label}
                  </a>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-20 pt-8 outline-none sm:px-6 sm:pt-12">
        <AnimatePresence mode="wait">
          <motion.div key={route} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer onReset={resetAll} />
    </div>
  )
}

export function Footer({ onReset }: { onReset: () => void }) {
  return (
    <footer className="on-dark bg-ink text-paper" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-paper/70">
            CredRise is an educational prototype. Its score is an illustrative model, not an official CIBIL or credit bureau score, and nothing here guarantees a change to your actual credit score.
          </p>
          <div className="mt-5 inline-flex items-center gap-3 rounded-2xl bg-lime px-4 py-3 text-ink">
            <img src={`${import.meta.env.BASE_URL}sure-logo.svg`} alt="Sure Financial logo" className="h-8 w-auto" />
            <span className="text-sm font-extrabold leading-tight">Prepared for<br /><span className="font-semibold">Sure Financial</span></span>
          </div>
        </div>
        <div className="text-sm text-paper/70">
          <p className="font-bold text-paper">Your data stays on this device</p>
          <p className="mt-2">Inputs are saved in your browser's local storage only. No account, no server, no credit bureau connection.</p>
          <button type="button" onClick={onReset} className="mt-4 min-h-11 rounded-full border border-paper/40 px-5 text-sm font-bold text-paper hover:bg-paper hover:text-ink">
            Clear all saved data
          </button>
        </div>
      </div>
    </footer>
  )
}
