import type { ChangeEvent } from 'react'
import type { PageSlot } from '../../../lib/buildPages'

type CardSlotProps = {
  slot: PageSlot
  label: string
  imageUrl: string | undefined
  isUploading: boolean
  /** Hay otra subida en curso: no se puede elegir foto todavía. */
  isLocked: boolean
  onPickPhoto: (file: File) => void
}

export function CardSlot({ slot, label, imageUrl, isUploading, isLocked, onPickPhoto }: CardSlotProps) {
  if (slot.card) {
    return (
      <div className="card-slot">
        {imageUrl ? <img src={imageUrl} alt={`Carta del ${label}`} loading="lazy" /> : <span>Sin foto</span>}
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
