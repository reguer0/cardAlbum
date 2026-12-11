import { useEffect, useReducer } from 'react'
import { flipReducer, initialFlipState, type FlipAction, type FlipDirection } from '../../../lib/pageFlip'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const turnAction = (direction: FlipDirection, viewCount: number): FlipAction => ({
  type: 'turn',
  direction,
  pageCount: viewCount,
  animate: !prefersReducedMotion(),
})

const KEY_DIRECTIONS: Partial<Record<string, FlipDirection>> = { ArrowRight: 'forward', ArrowLeft: 'back' }

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

/** Vista visible (una hoja o dos enfrentadas) y giro en curso. Botones, flechas del teclado y gestos. */
export function usePageFlip(viewCount: number) {
  const [state, dispatch] = useReducer(flipReducer, initialFlipState)
  const current = Math.min(state.current, viewCount - 1)

  const turn = (direction: FlipDirection) => dispatch(turnAction(direction, viewCount))

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const direction = KEY_DIRECTIONS[event.key]
      if (!direction || isTypingTarget(event.target)) return
      dispatch(turnAction(direction, viewCount))
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [viewCount])

  return {
    current,
    flip: state.flip,
    canGoBack: current > 0,
    canGoForward: current < viewCount - 1,
    turn,
    finishFlip: () => dispatch({ type: 'finish' }),
  }
}
