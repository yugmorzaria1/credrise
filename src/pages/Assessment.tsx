import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Wand2 } from 'lucide-react'
import { Button, Card, PageHeader, Segmented } from '../components/ui'
import { EMPTY_RAW, toRaw, validateAssessment, type FieldErrors, type RawAssessment } from '../lib/validation'
import { useAssessment } from '../hooks/AssessmentContext'
import { go } from '../hooks/useRoute'
import { SAMPLE_ASSESSMENT } from '../data/content'
import { formatINR } from '../utils/format'

const STEPS: { title: string; fields: (keyof RawAssessment)[] }[] = [
  { title: 'Credit cards', fields: ['officialScore', 'creditLimit', 'outstanding'] },
  { title: 'Payments & history', fields: ['missedPayments', 'activeAccounts', 'historyYears', 'enquiries'] },
  { title: 'Your status', fields: ['hasActiveLoans', 'hasOverdue', 'reviewedReport'] },
]

function Field({ id, label, help, error, children }: { id: string; label: string; help: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-base font-extrabold">{label}</label>
      <p id={`${id}-help`} className="mb-2 mt-0.5 text-sm text-ink/60">{help}</p>
      {children}
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-bold text-ink underline decoration-wavy">{error}</p>}
    </div>
  )
}

export function Assessment() {
  const { assessment, setAssessment } = useAssessment()
  const [raw, setRaw] = useState<RawAssessment>(assessment ? toRaw(assessment) : EMPTY_RAW)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [step, setStep] = useState(0)

  const set = <K extends keyof RawAssessment>(k: K, v: RawAssessment[K]) => {
    setRaw((r) => ({ ...r, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const text = (k: keyof RawAssessment, mode: 'numeric' | 'decimal', placeholder: string, prefix?: string) => (
    <div className="relative">
      {prefix && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-ink/60">{prefix}</span>}
      <input
        id={k} inputMode={mode} autoComplete="off" placeholder={placeholder}
        value={raw[k] as string} onChange={(e) => set(k, e.target.value as never)}
        aria-invalid={!!errors[k]} aria-describedby={`${k}-help${errors[k] ? ` ${k}-err` : ''}`}
        className={`min-h-12 w-full rounded-2xl border-2 bg-paper px-4 text-lg font-semibold outline-none focus:border-ink ${prefix ? 'pl-9' : ''} ${errors[k] ? 'border-ink' : 'border-ink/20'}`}
      />
    </div>
  )

  const yn = (k: 'hasActiveLoans' | 'hasOverdue' | 'reviewedReport', label: string, help: string) => (
    <div>
      <p id={`${k}-label`} className="text-base font-extrabold">{label}</p>
      <p id={`${k}-help`} className="mb-2 mt-0.5 text-sm text-ink/60">{help}</p>
      <Segmented name={label} value={raw[k]} onChange={(v) => set(k, v)} error={errors[k]} describedBy={`${k}-help`} />
      {errors[k] && <p role="alert" className="mt-1.5 text-sm font-bold underline decoration-wavy">{errors[k]}</p>}
    </div>
  )

  const validateStep = (s: number): boolean => {
    const { errors: all } = validateAssessment(raw)
    const mine: FieldErrors = {}
    STEPS[s].fields.forEach((f) => { if (all[f]) mine[f] = all[f] })
    setErrors((prev) => ({ ...prev, ...mine }))
    return Object.keys(mine).length === 0
  }

  const next = () => { if (validateStep(step)) setStep((s) => s + 1) }
  const submit = () => {
    const { errors: e, value } = validateAssessment(raw)
    setErrors(e)
    if (!value) {
      const firstBad = STEPS.findIndex((s) => s.fields.some((f) => e[f]))
      if (firstBad >= 0) setStep(firstBad)
      return
    }
    setAssessment(value)
    go('/dashboard')
  }
  const fillSample = () => { setRaw(toRaw(SAMPLE_ASSESSMENT)); setErrors({}) }

  const lim = Number(raw.creditLimit.replace(/,/g, '')), out = Number(raw.outstanding.replace(/,/g, ''))
  const overLimit = raw.creditLimit !== '' && raw.outstanding !== '' && out > lim

  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="Step 1 of 3 · Assessment" title="Tell us where you stand.">
        Answer a few questions. Your inputs stay in this browser and are never sent anywhere.
      </PageHeader>

      <ol className="mb-6 flex gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex-1" aria-current={i === step ? 'step' : undefined}>
            <div className={`h-2 rounded-full ${i <= step ? 'bg-ink' : 'bg-ink/10'}`} />
            <span className={`mt-2 block text-xs font-extrabold sm:text-sm ${i === step ? '' : 'text-ink/50'}`}>{i + 1}. {s.title}</span>
          </li>
        ))}
      </ol>

      <Card>
        <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="space-y-7">
          {step === 0 && (<>
            <Field id="officialScore" label="Current official credit score (optional)" help="From a credit bureau such as CIBIL; ranges 300-900. Leave blank if you don't know it." error={errors.officialScore}>
              {text('officialScore', 'numeric', 'e.g. 720')}
            </Field>
            <Field id="creditLimit" label="Total credit card limit" help="Add up the limits of all your credit cards. Enter 0 if you have none." error={errors.creditLimit}>
              {text('creditLimit', 'numeric', 'e.g. 200000', '₹')}
            </Field>
            <Field id="outstanding" label="Current outstanding card balance" help="The total amount currently owed across your cards." error={errors.outstanding}>
              {text('outstanding', 'numeric', 'e.g. 60000', '₹')}
            </Field>
            {overLimit && <p className="rounded-2xl bg-lime p-3 text-sm font-bold">Your balance ({formatINR(out)}) is above your limit ({formatINR(lim)}). We'll treat this as over-limit.</p>}
          </>)}
          {step === 1 && (<>
            <Field id="missedPayments" label="Missed payments in the last 12 months" help="Any EMI or card payment not made by its due date. Enter 0 if none." error={errors.missedPayments}>
              {text('missedPayments', 'numeric', '0')}
            </Field>
            <Field id="activeAccounts" label="Active credit accounts" help="Open loans and credit cards combined." error={errors.activeAccounts}>
              {text('activeAccounts', 'numeric', '0')}
            </Field>
            <Field id="historyYears" label="Age of your oldest credit account (years)" help="Decimals are fine, e.g. 2.5. Enter 0 if you have no credit history yet." error={errors.historyYears}>
              {text('historyYears', 'decimal', 'e.g. 4')}
            </Field>
            <Field id="enquiries" label="Credit enquiries in the last 6 months" help="Times a lender checked your report because you applied for credit." error={errors.enquiries}>
              {text('enquiries', 'numeric', '0')}
            </Field>
          </>)}
          {step === 2 && (<>
            {yn('hasActiveLoans', 'Do you have any active loans?', 'Home, vehicle, personal, education or similar.')}
            {yn('hasOverdue', 'Do you have any overdue payments right now?', 'A due date has passed and the amount is still unpaid.')}
            {yn('reviewedReport', 'Have you checked your credit report recently?', 'For example within the last 12 months.')}
          </>)}
        </motion.div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back</Button>
          {step < STEPS.length - 1
            ? <Button onClick={next}>Next <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
            : <Button variant="lime" onClick={submit}><Check className="h-4 w-4" aria-hidden="true" /> See my dashboard</Button>}
        </div>
      </Card>
      <button type="button" onClick={fillSample} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold underline decoration-2 underline-offset-4 hover:bg-lime">
        <Wand2 className="h-4 w-4" aria-hidden="true" /> Fill with sample data (for demo)
      </button>
    </div>
  )
}
