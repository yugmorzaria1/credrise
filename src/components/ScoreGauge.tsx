import { motion } from 'framer-motion'
import { useCountUp } from '../hooks/useCountUp'

interface Props {
  value: number
  max: number
  label: string
  caption?: string
  size?: number
  dark?: boolean
}

export function ScoreGauge({ value, max, label, caption, size = 240, dark = false }: Props) {
  const shown = useCountUp(value)
  const r = 90
  const c = 2 * Math.PI * r
  const frac = Math.max(0, Math.min(1, value / max))
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(value)} out of ${max}`}>
      <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="110" cy="110" r={r} fill="none" strokeWidth="18" stroke={dark ? '#fefefe' : '#100f0f'} opacity="0.12" />
        <motion.circle
          cx="110" cy="110" r={r} fill="none" strokeWidth="18" strokeLinecap="round"
          stroke={dark ? '#e7fe9c' : '#100f0f'}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - frac) }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-6xl font-extrabold tabular-nums tracking-tight">{Math.round(shown)}</span>
        <span className={`text-xs font-bold uppercase tracking-wider ${dark ? 'text-paper/60' : 'text-ink/60'}`}>out of {max}</span>
        {caption && <span className={`mt-2 rounded-full px-3 py-0.5 text-sm font-extrabold ${dark ? 'bg-lime text-ink' : 'bg-ink text-paper'}`}>{caption}</span>}
      </div>
    </div>
  )
}
