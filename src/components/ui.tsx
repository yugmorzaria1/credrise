import { motion } from 'framer-motion'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { SCORE_DISCLAIMER } from '../lib/scoring'

export function Card({ children, tone = 'light', className = '' }: { children: ReactNode; tone?: 'light' | 'dark' | 'lime'; className?: string }) {
  const tones = {
    light: 'bg-paper border border-ink/10',
    dark: 'bg-ink text-paper on-dark',
    lime: 'bg-lime text-ink',
  }
  return <div className={`rounded-3xl p-5 sm:p-6 ${tones[tone]} ${className}`}>{children}</div>
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'lime' | 'ghost' }
const BTN = {
  primary: 'bg-ink text-paper hover:bg-ink/85',
  secondary: 'bg-paper text-ink border-2 border-ink hover:bg-ink hover:text-paper',
  lime: 'bg-lime text-ink hover:bg-lime/80',
  ghost: 'text-ink hover:bg-ink/5',
} as const
export const btnClass = (v: keyof typeof BTN = 'primary') =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${BTN[v]}`
export function Button({ variant = 'primary', className = '', ...p }: BtnProps) {
  return <button type="button" {...p} className={`${btnClass(variant)} ${className}`} />
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-8 max-w-3xl">
      <p className="mb-3 inline-block rounded-full bg-lime px-3 py-1 text-xs font-extrabold uppercase tracking-wider">{eyebrow}</p>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      {children && <p className="mt-3 text-base leading-relaxed text-ink/70 sm:text-lg">{children}</p>}
    </header>
  )
}

export function ProgressBar({ value, max = 100, label, tone = 'ink', height = 'h-3' }: { value: number; max?: number; label: string; tone?: 'ink' | 'lime'; height?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={`${height} w-full overflow-hidden rounded-full ${tone === 'lime' ? 'bg-paper/15' : 'bg-ink/10'}`}
    >
      <motion.div
        className={`h-full rounded-full ${tone === 'lime' ? 'bg-lime' : 'bg-ink'}`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </div>
  )
}

export function Badge({ children, tone = 'ink' }: { children: ReactNode; tone?: 'ink' | 'lime' | 'outline' }) {
  const t = { ink: 'bg-ink text-paper', lime: 'bg-lime text-ink', outline: 'border border-ink/30 text-ink' }
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${t[tone]}`}>{children}</span>
}

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <aside className="flex gap-3 rounded-2xl border border-ink/15 bg-ink/[0.03] p-4 text-sm leading-relaxed text-ink/75" aria-label="Disclaimer">
      <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p>{compact ? 'CredRise Illustrative Credit Health Score: Not an official CIBIL or credit bureau score. Educational demonstration only.' : SCORE_DISCLAIMER}</p>
    </aside>
  )
}

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay }}>
      {children}
    </motion.div>
  )
}

export function Segmented({ value, onChange, name, error, describedBy }: { value: boolean | null; onChange: (v: boolean) => void; name: string; error?: string; describedBy?: string }) {
  return (
    <div role="radiogroup" aria-label={name} aria-describedby={describedBy} aria-invalid={!!error} className="inline-flex rounded-full border-2 border-ink p-1">
      {[true, false].map((v) => (
        <button
          key={String(v)}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={`min-h-10 min-w-20 rounded-full px-5 text-sm font-bold transition-colors ${value === v ? 'bg-ink text-paper' : 'text-ink hover:bg-ink/5'}`}
        >
          {v ? 'Yes' : 'No'}
        </button>
      ))}
    </div>
  )
}
