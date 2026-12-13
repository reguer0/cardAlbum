import type { AlbumPage } from '../../../lib/buildPages'
import { CardSlot } from './CardSlot'
import type { ZoomedCard } from './CardZoom'

type AlbumSheetProps = {
  page: AlbumPage
  imageUrls: Map<string, string>
  uploadingSlot: number | null
  onPickPhoto: (slot: number, file: File) => void
  onOpenCard: (card: ZoomedCard) => void
}

export function AlbumSheet({ page, imageUrls, uploadingSlot, onPickPhoto, onOpenCard }: AlbumSheetProps) {
  const pageNumber = page.index + 1

  return (
    <section className="album-sheet" aria-label={`Hoja ${pageNumber}`}>
      {page.slots.map((slot, position) => (
        <CardSlot
          key={slot.slot}
          slot={slot}
          label={`hueco ${position + 1} de la hoja ${pageNumber}`}
          imageUrl={slot.card ? imageUrls.get(slot.card.imagePath) : undefined}
          isUploading={uploadingSlot === slot.slot}
          isLocked={uploadingSlot !== null}
          onPickPhoto={(file) => onPickPhoto(slot.slot, file)}
          onOpenCard={onOpenCard}
        />
      ))}
    </section>
  )
}
