import { useEffect, useState } from 'react'

const storageKey = 'dailyCompletion'

function readCompleted(date: string): string[] {
  const saved = localStorage.getItem(storageKey)
  if (!saved) return []

  try {
    const record = JSON.parse(saved)
    if (record?.date === date && Array.isArray(record.completed)) {
      return record.completed.filter((key: unknown) => typeof key === 'string')
    }
  } catch {
    // A malformed record starts the day with no completed exercises.
  }

  return []
}

export function useDailyCompletion() {
  const [completed, setCompleted] = useState(() => readCompleted(new Date().toDateString()))

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>

    const refresh = () => {
      const now = new Date()
      setCompleted(readCompleted(now.toDateString()))
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      clearTimeout(timer)
      timer = setTimeout(refresh, midnight.getTime() - now.getTime())
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) refresh()
    }

    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', handleStorage)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', handleStorage)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  const setComplete = (key: string, complete: boolean) => {
    const date = new Date().toDateString()
    const current = readCompleted(date)
    if (current.includes(key) === complete) {
      setCompleted(current)
      return
    }

    const next = complete ? [...current, key] : current.filter((entry) => entry !== key)
    localStorage.setItem(storageKey, JSON.stringify({ date, completed: next }))
    setCompleted(next)
  }

  return { isComplete: (key: string) => completed.includes(key), setComplete }
}
