import { firstPageOfView, viewCount, viewOfPage, type ViewLayout } from './spread'

export type FlipDirection = 'forward' | 'back'

export type Flip = {
  direction: FlipDirection
  layout: ViewLayout
  fromView: number
  targetView: number
}

/** `page` es una hoja, no una vista: así sobrevive a los cambios entre una y dos hojas. */
export type FlipState = { page: number; flip: Flip | null }

export type FlipAction =
  | { type: 'turn'; direction: FlipDirection; layout: ViewLayout; pageCount: number; animate: boolean }
  | { type: 'finish' }

export const initialFlipState: FlipState = { page: 0, flip: null }

/** Vista actual, limitada a las que existen aunque cambie el número de hojas. */
export function currentView(state: FlipState, layout: ViewLayout, pageCount: number): number {
  return Math.min(viewOfPage(state.page, layout), viewCount(pageCount, layout) - 1)
}

/** El giro en curso, si se empezó con la disposición actual. Uno de otra disposición se descarta. */
export function activeFlip(state: FlipState, layout: ViewLayout): Flip | null {
  return state.flip?.layout === layout ? state.flip : null
}

function startTurn(state: FlipState, action: Extract<FlipAction, { type: 'turn' }>): FlipState {
  const { direction, layout, pageCount, animate } = action
  const fromView = currentView(state, layout, pageCount)
  const targetView = direction === 'forward' ? fromView + 1 : fromView - 1
  if (targetView < 0 || targetView >= viewCount(pageCount, layout)) return state

  if (!animate) return { page: firstPageOfView(targetView, layout), flip: null }
  return { page: state.page, flip: { direction, layout, fromView, targetView } }
}

/** Mientras una hoja gira se ignoran más giros, para que la animación no se corte. */
export function flipReducer(state: FlipState, action: FlipAction): FlipState {
  if (action.type === 'finish') {
    if (!state.flip) return state
    return { page: firstPageOfView(state.flip.targetView, state.flip.layout), flip: null }
  }
  if (activeFlip(state, action.layout)) return state
  // Un giro de otra disposición nunca terminará (su hoja ya no se pinta): se descarta.
  return startTurn(state.flip ? { page: state.page, flip: null } : state, action)
}
