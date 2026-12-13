import type { ChangeEvent } from 'react'
import type { PageSlot } from '../../../lib/buildPages'
import type { ZoomedCard } from './CardZoom'

type CardSlotProps = {
  slot: PageSlot
  label: string
  imageUrl: string | undefined
  isUploading: boolean
  /** Hay otra subida en curso: no se puede elegir foto todavía. */
  isLocked: boolean
  onPickPhoto: (file: File) => void
  onOpenCard: (card: ZoomedCard) => void
}

export function CardSlot({ slot, label, imageUrl, isUploading, isLocked, onPickPhoto, onOpenCard }: CardSlotProps) {
  if (slot.card) {
    return (
      <div className="card-slot">
        {imageUrl ? (
          <button
            type="button"
            className="card-slot__open"
            aria-label={`Ver de cerca la carta del ${label}`}
            onClick={() => onOpenCard({ imageUrl, alt: `Carta del ${label}` })}
          >
            <img src={imageUrl} alt="" loading="lazy" />
          </button>
        ) : (
          <span>Sin foto</span>
        )}
      </div>
    )
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Se vacía para poder volver a elegir la misma foto si la subida falla.
    event.target.value = ''
    if (file) onPickPhoto(file)
  }

  return (
    <label className="card-slot card-slot--empty" aria-busy={isUploading}>
      <input
        type="file"
        accept="image/*"
        className="visually-hidden"
        aria-label={`Añadir carta en el ${label}`}
        disabled={isLocked}
        onChange={handleChange}
      />
      <span aria-hidden="true">{isUploading ? 'Subiendo…' : '+'}</span>
    </label>
  )
}
