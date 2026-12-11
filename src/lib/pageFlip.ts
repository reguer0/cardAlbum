export type FlipDirection = 'forward' | 'back'

export type FlipState = {
  current: number
  flip: { direction: FlipDirection; target: number } | null
}

export type FlipAction =
  | { type: 'turn'; direction: FlipDirection; pageCount: number; animate: boolean }
  | { type: 'finish' }

export const initialFlipState: FlipState = { current: 0, flip: null }

function targetPage(current: number, direction: FlipDirection, pageCount: number): number | null {
  const target = direction === 'forward' ? current + 1 : current - 1
  return target >= 0 && target < pageCount ? target : null
}

/** Mientras una hoja gira se ignoran más giros, para que la animación no se corte. */
export function flipReducer(state: FlipState, action: FlipAction): FlipState {
  if (action.type === 'finish') {
    return state.flip ? { current: state.flip.target, flip: null } : state
  }
  if (state.flip) return state

  const target = targetPage(state.current, action.direction, action.pageCount)
  if (target === null) return state
  if (!action.animate) return { current: target, flip: null }
  return { current: state.current, flip: { direction: action.direction, target } }
}
