import { buildPages } from '../../../lib/buildPages'
import type { AlbumContents } from '../hooks/useAlbum'
import { usePageFlip } from '../hooks/usePageFlip'
import { AlbumSheet } from './AlbumSheet'
import './viewer.css'

type AlbumViewerProps = { contents: AlbumContents }

export function AlbumViewer({ contents }: AlbumViewerProps) {
  const pages = buildPages(contents.cards)
  const { current, canGoBack, canGoForward, goBack, goForward } = usePageFlip(pages.length)

  return (
    <div className="album-viewer">
      <AlbumSheet page={pages[current]} imageUrls={contents.imageUrls} />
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
