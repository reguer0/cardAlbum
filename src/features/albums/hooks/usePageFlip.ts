import { useEffect, useReducer } from 'react'
import { isTextEntry, keyDirection } from '../../../lib/keyDirection'
import { activeFlip, currentView, flipReducer, initialFlipState, type FlipDirection } from '../../../lib/pageFlip'
import { viewCount, type ViewLayout } from '../../../lib/spread'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Vista visible (una hoja o dos enfrentadas) y giro en curso. Botones, flechas del teclado y gestos. */
export function usePageFlip(pageCount: number, layout: ViewLayout) {
  const [state, dispatch] = useReducer(flipReducer, initialFlipState)
  const current = currentView(state, layout, pageCount)
  const views = viewCount(pageCount, layout)

  const turn = (direction: FlipDirection) =>
    dispatch({ type: 'turn', direction, layout, pageCount, animate: !prefersReducedMotion() })

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const direction = keyDirection(event)
      if (!direction || isTextEntry(event.target)) return
      dispatch({ type: 'turn', direction, layout, pageCount, animate: !prefersReducedMotion() })
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [layout, pageCount])

  return {
    current,
    flip: activeFlip(state, layout),
    canGoBack: current > 0,
    canGoForward: current < views - 1,
    turn,
    finishFlip: () => dispatch({ type: 'finish' }),
  }
}
