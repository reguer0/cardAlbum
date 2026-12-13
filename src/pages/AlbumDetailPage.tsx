import { AlbumViewer, useAlbum } from '../features/albums'
import { toUserMessage } from '../lib/errors'
import { routeToHash } from '../lib/route'

type AlbumDetailPageProps = { userId: string; albumId: string }

const LOAD_ERROR = 'No se ha podido cargar el álbum.'

export function AlbumDetailPage({ userId, albumId }: AlbumDetailPageProps) {
  const { data, error, reload } = useAlbum(albumId)
  const errorMessage = error ? <p role="alert">{toUserMessage(error, LOAD_ERROR)}</p> : null

  // Si falla una recarga se mantiene el visor con los datos anteriores y el aviso encima.
  const content = !data ? (
    (errorMessage ?? <p>Abriendo álbum…</p>)
  ) : !data.album ? (
    <p>Este álbum no existe o no es tuyo.</p>
  ) : (
    <>
      <h2>{data.album.name}</h2>
      {errorMessage}
      <AlbumViewer userId={userId} albumId={albumId} contents={data} onCardAdded={reload} />
    </>
  )

  return (
    <main>
      <a className="link-button" href={routeToHash({ name: 'albums' })}>← Mis álbumes</a>
      {content}
    </main>
  )
}
