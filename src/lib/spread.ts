import type { FlipDirection } from './pageFlip'

/** `single`: una hoja (móvil). `spread`: dos hojas enfrentadas como un libro abierto (escritorio). */
export type ViewLayout = 'single' | 'spread'

/** En `spread` la vista v muestra las hojas 2v-1 (izquierda) y 2v (derecha); la vista 0 abre con la tapa interior. */
export function viewCount(pageCount: number, layout: ViewLayout): number {
  return layout === 'single' ? pageCount : Math.floor(pageCount / 2) + 1
}

/** Vista en la que se ve una hoja. */
export function viewOfPage(page: number, layout: ViewLayout): number {
  return layout === 'single' ? page : Math.floor((page + 1) / 2)
}

/** Primera hoja visible de una vista: la que se conserva si cambia la disposición. */
export function firstPageOfView(view: number, layout: ViewLayout): number {
  return layout === 'single' ? view : Math.max(2 * view - 1, 0)
}

export function pagesInView(view: number, layout: ViewLayout): number[] {
  return layout === 'single' ? [view] : [2 * view - 1, 2 * view]
}

/** Índices de hoja: `base` queda debajo; la hoja que gira muestra `front` y, por detrás, `back`. */
export type FlipFaces = { base: number[]; front: number; back: number | null }

export function flipFaces(fromView: number, direction: FlipDirection, layout: ViewLayout): FlipFaces {
  if (layout === 'single') {
    return direction === 'forward'
      ? { base: [fromView + 1], front: fromView, back: null }
      : { base: [fromView], front: fromView - 1, back: null }
  }
  return direction === 'forward'
    ? { base: [2 * fromView - 1, 2 * fromView + 2], front: 2 * fromView, back: 2 * fromView + 1 }
    : { base: [2 * fromView - 3, 2 * fromView], front: 2 * fromView - 2, back: 2 * fromView - 1 }
}
