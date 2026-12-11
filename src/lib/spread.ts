import type { FlipDirection } from './pageFlip'

/** `single`: una hoja (móvil). `spread`: dos hojas enfrentadas como un libro abierto (escritorio). */
export type ViewLayout = 'single' | 'spread'

/** En `spread` la vista v muestra las hojas 2v-1 (izquierda) y 2v (derecha); la vista 0 abre con la tapa interior. */
export function viewCount(pageCount: number, layout: ViewLayout): number {
  return layout === 'single' ? pageCount : Math.floor(pageCount / 2) + 1
}

export function pagesInView(view: number, layout: ViewLayout): number[] {
  return layout === 'single' ? [view] : [2 * view - 1, 2 * view]
}

/** Índices de hoja: `base` queda debajo; la hoja que gira muestra `front` y, por detrás, `back`. */
export type FlipFaces = { base: number[]; front: number; back: number | null }

export function flipFaces(from: number, direction: FlipDirection, layout: ViewLayout): FlipFaces {
  if (layout === 'single') {
    return direction === 'forward'
      ? { base: [from + 1], front: from, back: null }
      : { base: [from], front: from - 1, back: null }
  }
  return direction === 'forward'
    ? { base: [2 * from - 1, 2 * from + 2], front: 2 * from, back: 2 * from + 1 }
    : { base: [2 * from - 3, 2 * from], front: 2 * from - 2, back: 2 * from - 1 }
}
