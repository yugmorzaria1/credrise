import { useEffect, useState } from 'react'

export type RoutePath = '/' | '/assessment' | '/dashboard' | '/calculator' | '/simulator' | '/roadmap' | '/radar' | '/tracker'
const VALID: RoutePath[] = ['/', '/assessment', '/dashboard', '/calculator', '/simulator', '/roadmap', '/radar', '/tracker']

const read = (): RoutePath => {
  const p = ('/' + window.location.hash.replace(/^#\/?/, '')) as RoutePath
  return VALID.includes(p) ? p : '/'
}

export function useRoute(): RoutePath {
  const [route, setRoute] = useState<RoutePath>(read)
  useEffect(() => {
    const on = () => {
      setRoute(read())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const go = (p: RoutePath) => {
  window.location.hash = p === '/' ? '' : p.slice(1)
}
