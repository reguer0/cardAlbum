import { useRef, type MouseEvent, type PointerEvent } from 'react'
import type { FlipDirection } from '../lib/pageFlip'
import { swipeDirection } from '../lib/swipe'

type Point = { x: number; y: number }

/** Detecta arrastres horizontales con pointer events y evita que el arrastre acabe en un clic. */
export function useSwipe(onSwipe: (direction: FlipDirection) => void) {
  const start = useRef<Point | null>(null)
  const swiped = useRef(false)

  const onPointerDown = (event: PointerEvent) => {
    start.current = { x: event.clientX, y: event.clientY }
    swiped.current = false
  }

  const onPointerUp = (event: PointerEvent) => {
    if (!start.current) return
    const direction = swipeDirection(event.clientX - start.current.x, event.clientY - start.current.y)
    start.current = null
    if (!direction) return
    swiped.current = true
    onSwipe(direction)
  }

  const onPointerCancel = () => {
    start.current = null
  }

  // Un arrastre que empieza en un hueco libre no debe abrir el selector de fotos.
  const onClickCapture = (event: MouseEvent) => {
    if (!swiped.current) return
    swiped.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return { onPointerDown, onPointerUp, onPointerCancel, onClickCapture }
}
