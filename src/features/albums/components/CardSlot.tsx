import type { PageSlot } from '../../../lib/buildPages'

type CardSlotProps = {
  slot: PageSlot
  label: string
  imageUrl: string | undefined
}

export function CardSlot({ slot, label, imageUrl }: CardSlotProps) {
  if (!slot.card) return <div className="card-slot card-slot--empty" aria-label={`${label}, libre`} />

  return (
    <div className="card-slot">
      {imageUrl ? <img src={imageUrl} alt={`Carta del ${label}`} loading="lazy" /> : <span>Sin foto</span>}
    </div>
  )
}
