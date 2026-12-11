import { useEffect, useReducer } from 'react'
import { flipReducer, initialFlipState, type FlipAction, type FlipDirection } from '../../../lib/pageFlip'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const turnAction = (direction: FlipDirection, pageCount: number): FlipAction => ({
  type: 'turn',
  direction,
  pageCount,
  animate: !prefersReducedMotion(),
})

const KEY_DIRECTIONS: Partial<Record<string, FlipDirection>> = { ArrowRight: 'forward', ArrowLeft: 'back' }

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

/** Hoja visible y giro en curso. Se pasa con botones y con las flechas del teclado. */
export function usePageFlip(pageCount: number) {
  const [state, dispatch] = useReducer(flipReducer, initialFlipState)
  const current = Math.min(state.current, pageCount - 1)

  const turn = (direction: FlipDirection) => dispatch(turnAction(direction, pageCount))

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const direction = KEY_DIRECTIONS[event.key]
      if (!direction || isTypingTarget(event.target)) return
      dispatch(turnAction(direction, pageCount))
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [pageCount])

  return {
    current,
    flip: state.flip,
    canGoBack: current > 0,
    canGoForward: current < pageCount - 1,
    goBack: () => turn('back'),
    goForward: () => turn('forward'),
    finishFlip: () => dispatch({ type: 'finish' }),
  }
}
