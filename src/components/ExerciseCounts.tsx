import styled from '@emotion/styled'
import { Fragment } from 'react'

export type CountField = 'sets' | 'reps'

interface ExerciseCountsProps {
  id: string
  sets: number
  reps: number
  onChange: (field: CountField, value: number) => void
  onClose: () => void
}

const StepPair = styled.div`
  display: grid;
  grid-template-columns: 44px minmax(44px, 1fr) 44px;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg);

  button {
    display: grid;
    place-items: center;
    height: 44px;
    color: var(--text);
    font-size: 20px;
    font-weight: 800;
    line-height: 1;
    cursor: pointer;
    user-select: none;
  }

  button:first-of-type {
    border-right: 1px solid var(--line);
    border-radius: 9px 0 0 9px;
  }

  button:last-of-type {
    border-left: 1px solid var(--line);
    border-radius: 0 9px 9px 0;
  }

  button:enabled:active {
    background: var(--accent-soft);
    color: var(--accent);
  }

  button:focus-visible {
    outline: 1px solid var(--text);
    outline-offset: -2px;
  }

  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
`

export default function ExerciseCounts({ id, sets, reps, onChange, onClose }: ExerciseCountsProps) {
  return (
    <div
      id={id}
      role="group"
      aria-label="Sets and reps"
      className="mt-2.5 grid grid-cols-[max-content_minmax(0,max-content)] items-center gap-x-2 gap-y-1.5 rounded-xl bg-[var(--bg-raised)] px-3 py-2.5 text-left"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}
    >
      {(['sets', 'reps'] as const).map((field) => {
        const label = field === 'sets' ? 'Sets' : 'Reps'
        const labelId = `${id}-${field}`
        const value = field === 'sets' ? sets : reps
        return (
          <Fragment key={field}>
            <span id={labelId} className="text-[15px] font-bold text-[var(--text)]">{label}</span>
            <StepPair className="font-display tabular">
              <button type="button" aria-label={`Decrease ${field}`} onClick={() => onChange(field, value - 1)} disabled={value === 1}>
                −
              </button>
              <output className="truncate px-2 text-base font-bold" aria-labelledby={labelId}>
                {value}
              </output>
              <button type="button" aria-label={`Increase ${field}`} onClick={() => onChange(field, value + 1)} disabled={value === Number.MAX_SAFE_INTEGER}>
                +
              </button>
            </StepPair>
          </Fragment>
        )
      })}
    </div>
  )
}
