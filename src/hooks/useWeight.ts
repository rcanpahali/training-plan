import { useState } from 'react'
import { readExerciseValue, saveExerciseValue } from '../data/exerciseStorage'

function clamp(value: number) {
  return Math.max(0, Math.round(value))
}

export function useWeight(key: string, defaultValue: number) {
  const storageKey = `weight_${key}`

  const [value, setValue] = useState(() => {
    const saved = readExerciseValue(storageKey)
    return clamp(saved ?? defaultValue)
  })

  const set = (val: number) => {
    const clamped = clamp(val)
    if (clamped === value) return
    saveExerciseValue(storageKey, clamped)
    setValue(clamped)
  }

  return { value, set }
}
