import { buildPages } from '../../../lib/buildPages'
import type { AlbumContents } from '../hooks/useAlbum'
import { useAddCard } from '../hooks/useAddCard'
import { usePageFlip } from '../hooks/usePageFlip'
import { AlbumSheet } from './AlbumSheet'
import { FlipStage } from './FlipStage'
import './viewer.css'

type AlbumViewerProps = {
  userId: string
  albumId: string
  contents: AlbumContents
  onCardAdded: () => void
}

export function AlbumViewer({ userId, albumId, contents, onCardAdded }: AlbumViewerProps) {
  const pages = buildPages(contents.cards)
  const { current, flip, canGoBack, canGoForward, goBack, goForward, finishFlip } = usePageFlip(pages.length)
  const { addPhoto, uploadingSlot, uploadError } = useAddCard({ userId, albumId }, onCardAdded)

  // Hacia delante gira la hoja actual y debajo espera la siguiente; hacia atrás vuelve la anterior encima.
  const baseIndex = flip?.direction === 'forward' ? flip.target : current
  const leafIndex = flip ? (flip.direction === 'forward' ? current : flip.target) : null
  const renderSheet = (index: number) => (
    <AlbumSheet
      page={pages[index]}
      imageUrls={contents.imageUrls}
      uploadingSlot={uploadingSlot}
      onPickPhoto={(slot, file) => void addPhoto(slot, file)}
    />
  )

  return (
    <div className="album-viewer">
      <FlipStage
        base={renderSheet(baseIndex)}
        leaf={leafIndex === null ? null : renderSheet(leafIndex)}
        direction={flip?.direction ?? null}
        onFlipEnd={finishFlip}
      />
      {uploadError && <p role="alert">{uploadError}</p>}
      <nav className="album-viewer__controls" aria-label="Pasar hojas">
        <button type="button" onClick={goBack} disabled={!canGoBack}>
          ← Anterior
        </button>
        <span aria-live="polite">
          Hoja {(flip?.target ?? current) + 1} de {pages.length}
        </span>
        <button type="button" onClick={goForward} disabled={!canGoForward}>
          Siguiente →
        </button>
      </nav>
    </div>
  )
}
