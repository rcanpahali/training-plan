import styled from '@emotion/styled'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useWeight } from '../hooks/useWeight'

interface WeightPickerProps {
  exerciseKey: string
  defaultValue: number
  active: boolean
}

const ITEM_WIDTH = 56
const MAX_WEIGHT = 200
const SETTLE_MS = 120
const weights = Array.from({ length: MAX_WEIGHT + 1 }, (_, weight) => weight)

const PickerWrap = styled.div`
  position: relative;
  flex: 1;
  min-width: 0;
  height: 52px;
`

const PickerScroll = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  overscroll-behavior-x: contain;

  &::-webkit-scrollbar {
    display: none;
  }
`

const Spacer = styled.div`
  /* Half the wrap's own width minus half an item, so scrollLeft = index * ITEM_WIDTH
     always lands index exactly under the indicator, regardless of how wide the wrap
     actually renders (which varies by environment: scrollbar presence, etc). */
  flex: 0 0 calc(50% - ${ITEM_WIDTH / 2}px);
`

const Item = styled.div`
  flex: 0 0 ${ITEM_WIDTH}px;
  text-align: center;
  scroll-snap-align: center;
  cursor: pointer;
  user-select: none;
  transition:
    opacity 0.15s,
    color 0.15s,
    font-size 0.15s;
`

const Indicator = styled.div`
  position: absolute;
  left: 50%;
  top: 3px;
  bottom: 3px;
  width: 60px;
  transform: translateX(-50%);
  border-radius: 10px;
  background: var(--accent-soft);
  pointer-events: none;
`

const StepButton = styled.button`
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--bg-raised);
  border: 1px solid var(--line);
  color: var(--text-muted);
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 800;
  cursor: pointer;
  user-select: none;

  &:active {
    background: var(--accent-soft);
    color: var(--accent);
    border-color: var(--accent);
  }
`

export default function WeightPicker({ exerciseKey, defaultValue, active }: WeightPickerProps) {
  const { value, set } = useWeight(exerciseKey, defaultValue)
  const scrollRef = useRef<HTMLDivElement>(null)
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const [activeIndex, setActiveIndex] = useState(value)
  // Mirrors activeIndex but updates synchronously, so rapid taps compute from the
  // real current position instead of a stale render closure.
  const activeIndexRef = useRef(activeIndex)
  // True while a tap/nudge-driven scrollTo animation is (supposedly) in flight.
  // Chromium can stall a smooth scrollTo short of its target when it's retargeted
  // mid-animation by a fast second tap, so scroll events firing during this window
  // are transient noise, not the user's intent, and must not overwrite the value
  // goToIndex already committed.
  const programmaticScroll = useRef(false)

  // Snap to the stored value with no animation whenever this picker becomes visible.
  // A picker mounted while its day panel is display:none can't lay out its scroll
  // container, so this also re-applies once the panel is actually shown.
  useLayoutEffect(() => {
    if (!active) return
    const el = scrollRef.current
    if (!el) return
    el.scrollLeft = activeIndex * ITEM_WIDTH
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  useEffect(() => () => clearTimeout(settleTimer.current), [])

  // Once the animation has been quiet for a beat, stop suppressing scroll-driven
  // updates, and snap-correct the wheel in case it stalled short of its target.
  const armSettle = (targetIndex: number) => {
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => {
      programmaticScroll.current = false
      const el = scrollRef.current
      const target = targetIndex * ITEM_WIDTH
      if (el && Math.abs(el.scrollLeft - target) > 1) el.scrollLeft = target
    }, SETTLE_MS)
  }

  const goToIndex = (index: number) => {
    activeIndexRef.current = index
    set(index)
    programmaticScroll.current = true
    scrollRef.current?.scrollTo({ left: index * ITEM_WIDTH, behavior: 'smooth' })
    armSettle(index)
  }

  const handleScroll = () => {
    // activeIndex always comes from the real scroll position, never from the tap
    // target directly, so the highlight can't get ahead of a still-animating scroll.
    const el = scrollRef.current
    if (!el) return
    const index = Math.min(MAX_WEIGHT, Math.max(0, Math.round(el.scrollLeft / ITEM_WIDTH)))
    setActiveIndex(index)

    if (programmaticScroll.current) {
      armSettle(activeIndexRef.current)
      return
    }

    activeIndexRef.current = index
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => set(index), SETTLE_MS)
  }

  const nudge = (dir: 1 | -1) => {
    goToIndex(Math.min(MAX_WEIGHT, Math.max(0, activeIndexRef.current + dir)))
  }

  return (
    <div className="mt-3 flex items-center gap-2">
      <StepButton type="button" onClick={() => nudge(-1)} aria-label="Decrease weight">
        −
      </StepButton>
      <PickerWrap>
        <PickerScroll ref={scrollRef} onScroll={handleScroll}>
          <Spacer />
          {weights.map((weight) => {
            const dist = Math.abs(weight - activeIndex)
            const isActive = dist === 0
            return (
              <Item
                key={weight}
                className={`font-display tabular ${isActive ? 'font-extrabold' : 'font-bold'}`}
                style={{
                  opacity: dist === 0 ? 1 : dist === 1 ? 0.5 : 0.28,
                  color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                  fontSize: isActive ? 19 : 15,
                }}
                onClick={() => goToIndex(weight)}
              >
                {weight}
              </Item>
            )
          })}
          <Spacer />
        </PickerScroll>
        <Indicator />
      </PickerWrap>
      <StepButton type="button" onClick={() => nudge(1)} aria-label="Increase weight">
        +
      </StepButton>
    </div>
  )
}
