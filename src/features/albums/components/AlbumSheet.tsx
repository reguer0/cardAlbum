import type { AlbumPage } from '../../../lib/buildPages'
import { CardSlot } from './CardSlot'

type AlbumSheetProps = {
  page: AlbumPage
  imageUrls: Map<string, string>
}

export function AlbumSheet({ page, imageUrls }: AlbumSheetProps) {
  const pageNumber = page.index + 1

  return (
    <section className="album-sheet" aria-label={`Hoja ${pageNumber}`}>
      {page.slots.map((slot, position) => (
        <CardSlot
          key={slot.slot}
          slot={slot}
          label={`hueco ${position + 1} de la hoja ${pageNumber}`}
          imageUrl={slot.card ? imageUrls.get(slot.card.imagePath) : undefined}
        />
      ))}
    </section>
  )
}
