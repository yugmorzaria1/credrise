import { Wand2 } from 'lucide-react'
import { Card, btnClass } from './ui'
import { useAssessment } from '../hooks/AssessmentContext'
import { SAMPLE_ASSESSMENT } from '../data/content'

export function EmptyState({ what }: { what: string }) {
  const { setAssessment } = useAssessment()
  return (
    <Card tone="lime" className="max-w-2xl !p-8">
      <h2 className="text-3xl font-extrabold tracking-tight">Start with a quick assessment</h2>
      <p className="mt-3 text-lg">Your {what} is built from your assessment. It takes about a minute.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href="#assessment" className={btnClass('primary')}>Analyze my credit</a>
        <button type="button" className={btnClass('secondary')} onClick={() => setAssessment(SAMPLE_ASSESSMENT)}>
          <Wand2 className="h-4 w-4" aria-hidden="true" /> Use sample data
        </button>
      </div>
    </Card>
  )
}
