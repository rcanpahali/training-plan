import { isExerciseValue } from './exerciseValues'

const endpoint = `${import.meta.env.BASE_URL}api/exercise-values`
let databaseValues: Record<string, number> | undefined
let pendingWrite = Promise.resolve()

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
  const saved = localStorage.getItem(key)
  return saved === null ? undefined : Number(saved)
}

export function saveExerciseValue(key: string, value: number) {
  if (!databaseValues) {
    localStorage.setItem(key, String(value))
    return
  }

  databaseValues[key] = value
  pendingWrite = pendingWrite.then(async () => {
    const response = await sendValues('PUT', { [key]: value })
    if (!response.ok) throw new Error('Could not save the exercise value')
  }).catch((error) => {
    console.error(error)
    window.alert('This exercise change could not be saved to SQLite. Try editing the value again.')
  })
}
