import { useCallback, useState } from 'react'
import { loadJSON, saveJSON } from '../lib/storage'

export function useLocalStorage<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => loadJSON<T>(key, initial))
  const set = useCallback(
    (v: T | ((p: T) => T)) => {
      setValue((prev) => {
        const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v
        saveJSON(key, next)
        return next
      })
    },
    [key],
  )
  return [value, set]
}
