import { useState } from 'react'
import { readExerciseValue, saveExerciseValue } from '../data/exerciseStorage'

function clamp(val: number, even: boolean) {
  val = Math.round(val)
  if (even && val % 2 !== 0) val = Math.round(val / 2) * 2
  return val < 0 ? 0 : val
}

export function useWeight(key: string, defaultValue: number, even: boolean) {
  const step = even ? 2 : 1
  const storageKey = `weight_${key}`

  const [value, setValue] = useState(() => {
    const saved = readExerciseValue(storageKey)
    return clamp(saved ?? defaultValue, even)
  })

  const set = (val: number) => {
    const clamped = clamp(val, even)
    if (clamped === value) return
    saveExerciseValue(storageKey, clamped)
    setValue(clamped)
  }

  return { value, step, set }
}
