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
  grid-template-columns: 2.25rem minmax(0, max-content);
  align-items: center;
  gap: 8px;
  min-width: 0;
`

const StepPair = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg);

  button {
    display: grid;
    place-items: center;
    flex: 0 0 44px;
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
      className="mt-2.5 grid rounded-xl bg-[var(--bg-raised)] px-3 py-2.5 gap-1.5"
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
          <CountRow key={field}>
            <span id={labelId} className="text-[15px] font-semibold text-[var(--text)]">{label}</span>
            <StepPair className="font-display tabular">
              <button type="button" aria-label={`Decrease ${field}`} onClick={() => onChange(field, value - 1)} disabled={value === 1}>
                −
              </button>
              <output className="min-w-11 truncate px-2 text-center text-base font-bold" aria-labelledby={labelId}>
                {value}
              </output>
              <button type="button" aria-label={`Increase ${field}`} onClick={() => onChange(field, value + 1)} disabled={value === Number.MAX_SAFE_INTEGER}>
                +
              </button>
            </StepPair>
          </CountRow>
        )
      })}
    </div>
  )
}
