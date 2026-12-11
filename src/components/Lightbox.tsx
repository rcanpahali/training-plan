import styled from '@emotion/styled'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { Exercise } from '../data/exercises'

interface LightboxProps {
  exercise: Exercise | null
  onClose: () => void
}

const CopyBtn = styled.button`
  font-size: 20px;
  color: var(--text-muted);
  cursor: pointer;
  padding: 10px 14px;
  border-radius: 10px;
  background: var(--bg-raised);
  border: 1px solid var(--line);
  line-height: 1;
  user-select: none;

  &.copied {
    color: var(--accent);
    background: var(--accent-soft);
    border-color: var(--accent);
  }
`

export default function Lightbox({ exercise, onClose }: LightboxProps) {
  if (!exercise) return null

  return <ImageDetails key={exercise.key} exercise={exercise} onClose={onClose} />
}

function ImageDetails({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus({ preventScroll: true })

    return () => {
      clearTimeout(copyTimer.current)
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])

  const query = encodeURIComponent(exercise.name + ' exercise')

  const copyName = () => {
    navigator.clipboard.writeText(exercise.name).then(() => {
      setCopied(true)
      clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 1500)
    })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    }
    if (event.key !== 'Tab') return

    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]')
    const first = controls[0]
    const last = controls[controls.length - 1]
    const boundary = event.shiftKey ? first : last
    if (document.activeElement === boundary) {
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next.focus()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-6 gap-5 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="Close image details"
        onClick={onClose}
        className="absolute right-4 flex items-center justify-center w-11 h-11 rounded-full bg-[var(--bg-raised)] border border-[var(--line)] text-xl text-[var(--text-muted)] cursor-pointer"
        style={{ top: 'calc(var(--safe-top) + 16px)' }}
      >
        ✕
      </button>
      <img
        src={exercise.image}
        alt={exercise.name}
        style={{ filter: 'invert(1)' }}
        className="lightbox-img max-w-full max-h-[60vh] rounded-2xl object-contain"
      />
      <div className="text-xs text-[var(--text-muted)] text-center">
        Artwork by{' '}
        <a href="https://alexmollard.github.io/Open-Exercise-Art/" target="_blank" rel="noreferrer" className="underline">
          Open Exercise Art / Alex Mollard
        </a>
        {' · '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer" className="underline">
          CC BY-SA 4.0
        </a>
      </div>
      <div className="flex items-center gap-3">
        <span id={titleId} className="text-lg font-semibold text-[var(--text)] text-center">{exercise.name}</span>
        <CopyBtn
          type="button"
          aria-label={copied ? 'Exercise name copied' : 'Copy exercise name'}
          className={copied ? 'copied' : ''}
          onClick={copyName}
        >
          ⎘
        </CopyBtn>
      </div>
      <div className="flex gap-3 w-full">
        <a
          href={`https://www.youtube.com/results?search_query=${query}`}
          target="_blank"
          rel="noreferrer"
          className="flex-1 text-center py-3.5 rounded-xl text-sm font-semibold text-[#ff6b6b] bg-red-900/30 border border-red-700/40"
        >
          YouTube
        </a>
        <a
          href={`https://www.google.com/search?q=${query}`}
          target="_blank"
          rel="noreferrer"
          className="flex-1 text-center py-3.5 rounded-xl text-sm font-semibold text-[#7ab3ff] bg-blue-900/30 border border-blue-700/40"
        >
          Google
        </a>
      </div>
    </div>
  )
}
