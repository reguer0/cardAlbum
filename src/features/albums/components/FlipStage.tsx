import type { AnimationEvent, ReactNode } from 'react'
import { useSwipe } from '../../../hooks/useSwipe'
import type { FlipDirection } from '../../../lib/pageFlip'
import type { ViewLayout } from '../../../lib/spread'

type Leaf = { direction: FlipDirection; front: ReactNode; back: ReactNode }

type FlipStageProps = {
  layout: ViewLayout
  /** Hojas que quedan debajo, visibles durante y después del giro. */
  base: ReactNode
  /** Hoja que gira sobre el lomo; null si no hay giro en curso. */
  leaf: Leaf | null
  onTurn: (direction: FlipDirection) => void
  onFlipEnd: () => void
}

export function FlipStage({ layout, base, leaf, onTurn, onFlipEnd }: FlipStageProps) {
  const swipeHandlers = useSwipe(onTurn)

  // Solo cuenta la animación de la propia hoja, no las de su contenido.
  const handleLeafAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onFlipEnd()
  }

  // Si la animación se cancela también se cierra el giro: si no, el visor quedaría bloqueado.
  // React no expone `onAnimationCancel`, así que se escucha el evento nativo.
  const listenAnimationCancel = (node: HTMLDivElement | null) => {
    if (!node) return
    const handleCancel = (event: Event) => {
      if (event.target === node) onFlipEnd()
    }
    node.addEventListener('animationcancel', handleCancel)
    return () => node.removeEventListener('animationcancel', handleCancel)
  }

  return (
    <div className={`flip-stage flip-stage--${layout}`} {...swipeHandlers}>
      {base}
      {leaf && (
        <div
          className={`flip-leaf flip-leaf--${leaf.direction}`}
          ref={listenAnimationCancel}
          onAnimationEnd={handleLeafAnimationEnd}
          inert
        >
          <div className="flip-leaf__face flip-leaf__front">{leaf.front}</div>
          <div className="flip-leaf__face flip-leaf__back">{leaf.back}</div>
        </div>
      )}
    </div>
  )
}
