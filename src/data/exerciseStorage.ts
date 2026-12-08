import { isExerciseValue } from './exerciseValues'

const endpoint = `${import.meta.env.BASE_URL}api/exercise-values`
const saveDelayMs = 400
let databaseValues: Record<string, number> | undefined
let pendingWrite = Promise.resolve()
let debouncedValues: Record<string, number> = {}
let saveTimer: ReturnType<typeof setTimeout> | undefined

function sendValues(method: 'POST' | 'PUT', values: Record<string, number>) {
  return fetch(endpoint, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
    keepalive: true,
  })
}

export async function connectExerciseStorage() {
  const response = await fetch(endpoint)
  // The static GitHub Pages build has no local API.
  if (response.status === 404 || (response.ok && !response.headers.get('Content-Type')?.includes('application/json'))) return
  if (!response.ok) throw new Error('Could not load the exercise database')

  const saved: Record<string, number> = await response.json()
  const legacy: Record<string, number> = {}
  for (const key of Object.keys(localStorage)) {
    const stored = localStorage.getItem(key)
    const value = Number(stored)
    if (stored && !Object.hasOwn(saved, key) && isExerciseValue(key, value)) legacy[key] = value
  }

  if (Object.keys(legacy).length) {
    const imported = await sendValues('POST', legacy)
    if (!imported.ok) throw new Error('Could not import saved exercise values')
    databaseValues = await imported.json()
  } else {
    databaseValues = saved
  }
}

export function readExerciseValue(key: string) {
  if (databaseValues) return databaseValues[key]
  const saved = debouncedValues[key] ?? localStorage.getItem(key)
  return saved === null ? undefined : Number(saved)
}

function writeExerciseValues(values: Record<string, number>) {
  if (!databaseValues) {
    for (const [key, value] of Object.entries(values)) {
      localStorage.setItem(key, String(value))
    }
    return
  }

  pendingWrite = pendingWrite.then(async () => {
    const response = await sendValues('PUT', values)
    if (!response.ok) throw new Error('Could not save exercise values')
  }).catch((error) => {
    console.error(error)
    window.alert('This exercise change could not be saved to SQLite. Try editing the value again.')
  })
}

function flushDebouncedValues() {
  if (saveTimer === undefined) return

  clearTimeout(saveTimer)
  saveTimer = undefined
  const values = debouncedValues
  debouncedValues = {}
  writeExerciseValues(values)
}

window.addEventListener('pagehide', flushDebouncedValues)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushDebouncedValues()
})

export function saveExerciseValue(key: string, value: number, { debounce = false } = {}) {
  if (databaseValues) databaseValues[key] = value
  if (debounce) {
    debouncedValues[key] = value
    clearTimeout(saveTimer)
    saveTimer = setTimeout(flushDebouncedValues, saveDelayMs)
  } else {
    writeExerciseValues({ [key]: value })
  }
}
