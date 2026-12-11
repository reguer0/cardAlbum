import type { ReactNode } from 'react'
import type { FlipDirection } from '../../../lib/pageFlip'

type FlipStageProps = {
  /** Hoja que queda debajo, visible durante y después del giro. */
  base: ReactNode
  /** Hoja que gira sobre el lomo; null si no hay giro en curso. */
  leaf: ReactNode | null
  direction: FlipDirection | null
  onFlipEnd: () => void
}

export function FlipStage({ base, leaf, direction, onFlipEnd }: FlipStageProps) {
  return (
    <div className="flip-stage">
      {base}
      {leaf && direction && (
        <div className={`flip-leaf flip-leaf--${direction}`} onAnimationEnd={onFlipEnd} inert>
          <div className="flip-leaf__face flip-leaf__front">{leaf}</div>
          <div className="flip-leaf__face flip-leaf__back" />
        </div>
      )}
    </div>
  )
}
