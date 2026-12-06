export function isExerciseValue(key: string, value: unknown): value is number {
  return /^(weight|sets|reps)_[a-z0-9-]+$/.test(key)
    && typeof value === 'number'
    && Number.isSafeInteger(value)
    && value >= (key.startsWith('weight_') ? 0 : 1)
}
