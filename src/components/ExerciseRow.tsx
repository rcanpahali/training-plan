import styled from '@emotion/styled'
import { useId, useRef, useState } from 'react'
import { readExerciseValue, saveExerciseValue } from '../data/exerciseStorage'
import type { Exercise } from '../data/exercises'
import ExerciseCounts, { type CountField } from './ExerciseCounts'
import WeightPicker from './WeightPicker'

interface ExerciseRowProps {
  exercise: Exercise
  active: boolean
  onEnlarge: (exercise: Exercise) => void
}

const Row = styled.div`
  &:active:not(:focus-within) {
    background: var(--bg-raised);
  }
`

const Thumb = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 132px;
  height: 88px;
  border-radius: 14px;
  overflow: hidden;
  background: var(--bg-raised);

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
    filter: invert(1);
  }
`

const CountsBadge = styled.button`
  position: absolute;
  left: 5px;
  bottom: 0;
  min-height: 44px;
  display: flex;
  align-items: flex-end;
  padding-bottom: 5px;
  cursor: pointer;

  &:is(:focus-visible, [aria-expanded='true']) > span {
    border-color: var(--text-muted);
  }
`

const BadgeLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: rgba(20, 23, 26, 0.88);
  border: 1px solid rgba(237, 239, 239, 0.14);
  color: var(--text);
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  padding: 5px 7px;
  border-radius: 6px;
`

function readCount(exerciseKey: string, field: CountField) {
  const saved = readExerciseValue(`${field}_${exerciseKey}`)
  return saved !== undefined && Number.isSafeInteger(saved) && saved > 0 ? saved : undefined
}

export default function ExerciseRow({ exercise, active, onEnlarge }: ExerciseRowProps) {
  const editorId = useId()
  const badgeRef = useRef<HTMLButtonElement>(null)
  const [editing, setEditing] = useState(false)
  const [counts, setCounts] = useState(() => ({
    sets: readCount(exercise.key, 'sets'),
    reps: readCount(exercise.key, 'reps'),
  }))
  const [prescribedSets, prescribedReps] = exercise.sets.split(' × ')
  const sets = counts.sets ?? Number.parseInt(prescribedSets, 10)
  const reps = counts.reps ?? Number.parseInt(prescribedReps, 10)
  const badgeReps = counts.reps ?? prescribedReps

  const updateCount = (field: CountField, value: number) => {
    saveExerciseValue(`${field}_${exercise.key}`, value, { debounce: true })
    setCounts((current) => ({ ...current, [field]: value }))
  }

  const closeEditor = () => {
    setEditing(false)
    badgeRef.current?.focus({ preventScroll: true })
  }

  return (
    <Row className="py-3.5 border-b border-[var(--line)] cursor-pointer" onClick={() => onEnlarge(exercise)}>
      <div className="flex items-center gap-3">
        <Thumb>
          <img src={exercise.image} alt={exercise.name} />
          <CountsBadge
            ref={badgeRef}
            type="button"
            aria-label={`Edit sets and reps for ${exercise.name}. ${sets} sets, ${badgeReps} reps`}
            aria-expanded={editing}
            aria-controls={editing ? editorId : undefined}
            onClick={(event) => {
              event.stopPropagation()
              setEditing((current) => !current)
            }}
          >
            <BadgeLabel className="font-display tabular">
              {sets} × {badgeReps}
              <span className="text-[var(--text-muted)]" aria-hidden="true">✎</span>
            </BadgeLabel>
          </CountsBadge>
        </Thumb>
        <div className="flex-1 min-w-0">
          <div className="text-base font-semibold leading-tight">{exercise.name}</div>
          {exercise.alt && <div className="text-[13px] text-[var(--text-muted)] mt-1">{exercise.alt}</div>}
        </div>
      </div>
      {editing && <ExerciseCounts id={editorId} sets={sets} reps={reps} onChange={updateCount} onClose={closeEditor} />}
      <WeightPicker exerciseKey={exercise.key} defaultValue={exercise.default} even={exercise.even} active={active} />
    </Row>
  )
}
