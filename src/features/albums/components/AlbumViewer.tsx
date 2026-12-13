import { useState } from 'react'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { buildPages } from '../../../lib/buildPages'
import { flipFaces, pagesInView, type ViewLayout } from '../../../lib/spread'
import type { AlbumContents } from '../hooks/useAlbum'
import { useAddCard } from '../hooks/useAddCard'
import { usePageFlip } from '../hooks/usePageFlip'
import { AlbumSheet } from './AlbumSheet'
import { CardZoom, type ZoomedCard } from './CardZoom'
import { FlipStage } from './FlipStage'
import './viewer.css'

const SPREAD_QUERY = '(min-width: 900px)'

type AlbumViewerProps = {
  userId: string
  albumId: string
  contents: AlbumContents
  onCardAdded: () => void
}

export function AlbumViewer({ userId, albumId, contents, onCardAdded }: AlbumViewerProps) {
  const layout: ViewLayout = useMediaQuery(SPREAD_QUERY) ? 'spread' : 'single'
  const pages = buildPages(contents.cards)
  const { current, flip, canGoBack, canGoForward, turn, finishFlip } = usePageFlip(pages.length, layout)
  const { addPhoto, uploadingSlot, uploadError } = useAddCard({ userId, albumId }, contents.cards, onCardAdded)
  const [zoomedCard, setZoomedCard] = useState<ZoomedCard | null>(null)

  const renderSheet = (index: number | null) => {
    const page = index === null ? undefined : pages.at(index)
    // Fuera del rango (antes de la primera hoja en doble página) se ve la tapa interior.
    if (index === null || index < 0 || !page) return <div className="album-sheet album-sheet--blank" />
    return (
      <AlbumSheet
        page={page}
        imageUrls={contents.imageUrls}
        uploadingSlot={uploadingSlot}
        onPickPhoto={(slot, file) => void addPhoto(slot, file)}
        onOpenCard={setZoomedCard}
      />
    )
  }

  const faces = flip ? flipFaces(flip.fromView, flip.direction, layout) : null
  const basePages = faces ? faces.base : pagesInView(current, layout)
  const visiblePages = pagesInView(flip?.targetView ?? current, layout).filter((i) => i >= 0 && i < pages.length)

  return (
    <div className="album-viewer">
      <FlipStage
        layout={layout}
        base={basePages.map((index) => (
          <div key={index} className="flip-stage__page">
            {renderSheet(index)}
          </div>
        ))}
        leaf={
          flip && faces
            ? { direction: flip.direction, front: renderSheet(faces.front), back: renderSheet(faces.back) }
            : null
        }
        onTurn={turn}
        onFlipEnd={finishFlip}
      />
      {uploadError && <p role="alert">{uploadError}</p>}
      <nav className="album-viewer__controls" aria-label="Pasar hojas">
        <button type="button" onClick={() => turn('back')} disabled={!canGoBack}>
          ← Anterior
        </button>
        <span aria-live="polite">
          {visiblePages.length > 1 ? 'Hojas' : 'Hoja'} {visiblePages.map((i) => i + 1).join('–')} de {pages.length}
        </span>
        <button type="button" onClick={() => turn('forward')} disabled={!canGoForward}>
          Siguiente →
        </button>
      </nav>
      {zoomedCard && <CardZoom card={zoomedCard} onClose={() => setZoomedCard(null)} />}
    </div>
  )
}
