import { MotionConfig } from 'framer-motion'
import { AssessmentProvider } from './hooks/AssessmentContext'
import { useRoute } from './hooks/useRoute'
import { AppLayout } from './layouts/AppLayout'
import { Landing } from './pages/Landing'
import { Assessment } from './pages/Assessment'
import { Dashboard } from './pages/Dashboard'
import { Calculator } from './pages/Calculator'
import { Simulator } from './pages/Simulator'
import { Roadmap } from './pages/Roadmap'
import { Radar } from './pages/Radar'
import { Tracker } from './pages/Tracker'

const PAGES = {
  '/assessment': Assessment, '/dashboard': Dashboard, '/calculator': Calculator,
  '/simulator': Simulator, '/roadmap': Roadmap, '/radar': Radar, '/tracker': Tracker,
} as const

export default function App() {
  const route = useRoute()
  const Page = route === '/' ? null : PAGES[route]
  return (
    <MotionConfig reducedMotion="user">
      <AssessmentProvider>
        {Page ? <AppLayout route={route}><Page /></AppLayout> : <Landing />}
      </AssessmentProvider>
    </MotionConfig>
  )
}
