import styled from '@emotion/styled'
import { useId, useRef, useState, type PointerEvent } from 'react'
import { readExerciseValue, saveExerciseValue } from '../data/exerciseStorage'
import type { Exercise } from '../data/exercises'
import ExerciseCounts, { type CountField } from './ExerciseCounts'
import WeightPicker from './WeightPicker'

interface ExerciseRowProps {
  exercise: Exercise
  active: boolean
  complete: boolean
  onComplete: (complete: boolean) => void
  onEnlarge: (exercise: Exercise) => void
}

const Row = styled.div`
  margin-inline: -8px;
  padding-inline: 8px;

  &[data-complete='true'] {
    background: #24392e;
    border-radius: 12px;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: background-color 160ms ease;
  }
`

const RowHeader = styled.div`
  touch-action: pan-y pinch-zoom;
  user-select: none;

  button {
    cursor: pointer;
  }

  button:focus-visible {
    outline: 2px solid var(--text);
    outline-offset: 2px;
  }
`

const Thumb = styled.button`
  flex-shrink: 0;
  width: min(132px, 35%);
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
    pointer-events: none;
  }
`

const CompletionButton = styled.button`
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 50%;

  span {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border: 1px solid var(--text-muted);
    border-radius: inherit;
    font-weight: 700;
  }

  &[aria-pressed='true'] span {
    background: #9bdcb0;
    border-color: #9bdcb0;
    color: #172820;
  }
`

const SWIPE_START = 12
const SWIPE_COMPLETE = 64

interface Swipe {
  id: number
  x: number
  y: number
  horizontal: boolean
}

function readCount(exerciseKey: string, field: CountField) {
  const saved = readExerciseValue(`${field}_${exerciseKey}`)
  return saved !== undefined && Number.isSafeInteger(saved) && saved > 0 ? saved : undefined
}

export default function ExerciseRow({ exercise, active, complete, onComplete, onEnlarge }: ExerciseRowProps) {
  const editorId = useId()
  const detailsRef = useRef<HTMLButtonElement>(null)
  const swipe = useRef<Swipe | null>(null)
  const suppressClick = useRef(false)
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
    detailsRef.current?.focus({ preventScroll: true })
  }

  const startSwipe = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false }
  }

  const trackSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current
    if (!start || start.id !== event.pointerId || start.horizontal) return

    const dx = Math.abs(event.clientX - start.x)
    const dy = Math.abs(event.clientY - start.y)
    if (Math.max(dx, dy) < SWIPE_START) return
    suppressClick.current = true
    if (dx <= dy) {
      swipe.current = null
      return
    }

    start.horizontal = true
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const finishSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current
    if (!start || start.id !== event.pointerId) return
    swipe.current = null
    const dx = event.clientX - start.x
    const dy = Math.abs(event.clientY - start.y)
    if (dx >= SWIPE_COMPLETE && dx > dy * 1.25) {
      suppressClick.current = true
      if (!complete) onComplete(true)
    }
  }

  return (
    <Row className="py-3.5 border-b border-[var(--line)]" data-complete={complete}>
      <RowHeader
        className="flex items-center gap-3"
        onPointerDown={startSwipe}
        onPointerMove={trackSwipe}
        onPointerUp={finishSwipe}
        onPointerCancel={() => { swipe.current = null }}
        onPointerLeave={() => { if (!swipe.current?.horizontal) swipe.current = null }}
        onClickCapture={(event) => {
          if (!suppressClick.current || event.detail === 0) return
          suppressClick.current = false
          event.stopPropagation()
        }}
      >
        <Thumb
          type="button"
          aria-label={`View image for ${exercise.name}`}
          aria-haspopup="dialog"
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true })
            onEnlarge(exercise)
          }}
        >
          <img src={exercise.image} alt="" draggable={false} />
        </Thumb>
        <button
          ref={detailsRef}
          type="button"
          className="flex min-h-[88px] min-w-0 flex-1 flex-col items-start justify-center gap-1 rounded-md text-left"
          aria-expanded={editing}
          aria-controls={editing ? editorId : undefined}
          onClick={() => setEditing((current) => !current)}
        >
          <span className="text-base font-semibold leading-tight">{exercise.name}</span>
          <span className="font-display tabular max-w-full wrap-anywhere text-sm font-bold text-[var(--text-muted)]">
            <span className="sr-only">Sets and reps </span>{sets} × {badgeReps}
          </span>
          {exercise.alt && <span className="text-[13px] leading-tight text-[var(--text-muted)]">{exercise.alt}</span>}
        </button>
        <CompletionButton
          type="button"
          aria-label={`Mark ${exercise.name} complete`}
          aria-pressed={complete}
          onClick={() => onComplete(!complete)}
        >
          <span aria-hidden="true">{complete ? '✓' : ''}</span>
        </CompletionButton>
      </RowHeader>
      {editing && <ExerciseCounts id={editorId} sets={sets} reps={reps} onChange={updateCount} onClose={closeEditor} />}
      <WeightPicker exerciseKey={exercise.key} defaultValue={exercise.default} active={active} />
    </Row>
  )
}
