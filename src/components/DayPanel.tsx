import type { Day, Exercise } from '../data/exercises'
import ExerciseRow from './ExerciseRow'

interface DayPanelProps {
  day: Day
  active: boolean
  isComplete: (exerciseKey: string) => boolean
  setComplete: (exerciseKey: string, complete: boolean) => void
  onEnlarge: (exercise: Exercise) => void
}

export default function DayPanel({ day, active, isComplete, setComplete, onEnlarge }: DayPanelProps) {
  return (
    <div className={`h-full overflow-y-auto overflow-x-hidden ${active ? '' : 'hidden'}`}>
      <div className="px-4 pb-4" style={{ paddingTop: 'calc(var(--safe-top) + 12px)' }}>
        {day.exercises.map((exercise) => (
          <ExerciseRow
            key={exercise.key}
            exercise={exercise}
            active={active}
            complete={isComplete(exercise.key)}
            onComplete={(complete) => setComplete(exercise.key, complete)}
            onEnlarge={onEnlarge}
          />
        ))}
      </div>
    </div>
  )
}
