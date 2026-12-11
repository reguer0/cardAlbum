import type { FlipDirection } from './pageFlip'

/** Distancia mínima en px para que un arrastre cuente como pasar hoja. */
export const SWIPE_THRESHOLD = 50

/** Arrastrar hacia la izquierda pasa hacia delante, como en un libro. Los gestos más verticales se ignoran. */
export function swipeDirection(dx: number, dy: number, threshold = SWIPE_THRESHOLD): FlipDirection | null {
  if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy)) return null
  return dx < 0 ? 'forward' : 'back'
}
