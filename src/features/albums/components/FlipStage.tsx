import type { ReactNode } from 'react'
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

  return (
    <div className={`flip-stage flip-stage--${layout}`} {...swipeHandlers}>
      {base}
      {leaf && (
        <div className={`flip-leaf flip-leaf--${leaf.direction}`} onAnimationEnd={onFlipEnd} inert>
          <div className="flip-leaf__face flip-leaf__front">{leaf.front}</div>
          <div className="flip-leaf__face flip-leaf__back">{leaf.back}</div>
        </div>
      )}
    </div>
  )
}
