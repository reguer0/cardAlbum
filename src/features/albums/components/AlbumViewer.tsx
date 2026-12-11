import { buildPages } from '../../../lib/buildPages'
import type { AlbumContents } from '../hooks/useAlbum'
import { useAddCard } from '../hooks/useAddCard'
import { usePageFlip } from '../hooks/usePageFlip'
import { AlbumSheet } from './AlbumSheet'
import './viewer.css'

type AlbumViewerProps = {
  userId: string
  albumId: string
  contents: AlbumContents
  onCardAdded: () => void
}

export function AlbumViewer({ userId, albumId, contents, onCardAdded }: AlbumViewerProps) {
  const pages = buildPages(contents.cards)
  const { current, canGoBack, canGoForward, goBack, goForward } = usePageFlip(pages.length)
  const { addPhoto, uploadingSlot, uploadError } = useAddCard({ userId, albumId }, onCardAdded)

  return (
    <div className="album-viewer">
      <AlbumSheet
        page={pages[current]}
        imageUrls={contents.imageUrls}
        uploadingSlot={uploadingSlot}
        onPickPhoto={(slot, file) => void addPhoto(slot, file)}
      />
      {uploadError && <p role="alert">{uploadError}</p>}
      <nav className="album-viewer__controls" aria-label="Pasar hojas">
        <button type="button" onClick={goBack} disabled={!canGoBack}>
          ← Anterior
        </button>
        <span aria-live="polite">
          Hoja {current + 1} de {pages.length}
        </span>
        <button type="button" onClick={goForward} disabled={!canGoForward}>
          Siguiente →
        </button>
      </nav>
    </div>
  )
}
