import styled from '@emotion/styled'

export type CountField = 'sets' | 'reps'

interface ExerciseCountsProps {
  id: string
  sets: number
  reps: number
  onChange: (field: CountField, value: number) => void
  onClose: () => void
}

const CountRow = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  min-width: 0;
`

const StepPair = styled.div`
  display: flex;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-raised);

  button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    color: var(--text);
    font-size: 20px;
    font-weight: 800;
    line-height: 1;
    cursor: pointer;
    user-select: none;
  }

  button:first-of-type {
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
      className="mt-2.5 grid max-w-[378px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5"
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
        const value = field === 'sets' ? sets : reps
        return (
          <CountRow key={field} className="col-start-1">
            <span className="pl-1 text-[13px] text-[var(--text-muted)]">{label}</span>
            <output className="font-display tabular truncate text-right text-base font-bold" aria-label={label}>
              {value}
            </output>
            <StepPair className="font-display">
              <button type="button" aria-label={`Decrease ${field}`} onClick={() => onChange(field, value - 1)} disabled={value === 1}>
                −
              </button>
              <button type="button" aria-label={`Increase ${field}`} onClick={() => onChange(field, value + 1)} disabled={value === Number.MAX_SAFE_INTEGER}>
                +
              </button>
            </StepPair>
          </CountRow>
        )
      })}
      <button
        type="button"
        onClick={onClose}
        className="col-start-2 row-span-2 row-start-1 h-11 cursor-pointer rounded-[10px] border border-[var(--line)] bg-[var(--bg-raised)] px-3 text-sm font-semibold text-[var(--text)]"
      >
        Done
      </button>
    </div>
  )
}
