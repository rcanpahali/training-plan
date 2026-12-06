import styled from '@emotion/styled'

export type CountField = 'sets' | 'reps'

interface ExerciseCountsProps {
  id: string
  sets: number
  reps: number
  onChange: (field: CountField, value: number) => void
  onClose: () => void
}

const Field = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  min-height: 44px;
  padding: 0 4px;
  border-bottom: 1px solid var(--text-faint);
  color: var(--text-muted);
  font-size: 13px;

  &:focus-within {
    border-color: var(--text);
  }

  input {
    width: 0;
    flex: 1;
    min-width: 0;
    height: 100%;
    text-align: right;
    color: var(--text);
    font-size: 16px;
    font-weight: 700;
    outline: none;

    &::selection {
      background: var(--text-faint);
      color: var(--text);
    }
  }
`

export default function ExerciseCounts({ id, sets, reps, onChange, onClose }: ExerciseCountsProps) {
  return (
    <form
      id={id}
      aria-label="Sets and reps"
      className="mt-2 grid max-w-[378px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3"
      onClick={(event) => event.stopPropagation()}
      onSubmit={(event) => {
        event.preventDefault()
        onClose()
      }}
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
          <Field key={field}>
            {label}
            <input
              className="font-display tabular"
              type="text"
              inputMode="numeric"
              defaultValue={value}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => {
                const text = event.currentTarget.value
                const next = Number(text)
                if (/^\d+$/.test(text) && Number.isSafeInteger(next) && next > 0) onChange(field, next)
              }}
              onBlur={(event) => { event.currentTarget.value = String(value) }}
            />
          </Field>
        )
      })}
      <button
        type="submit"
        className="h-11 cursor-pointer rounded-[10px] border border-[var(--line)] bg-[var(--bg-raised)] px-3 text-sm font-semibold text-[var(--text)]"
      >
        Done
      </button>
    </form>
  )
}
