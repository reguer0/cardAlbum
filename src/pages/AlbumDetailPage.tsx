import { AlbumViewer, useAlbum } from '../features/albums'
import { routeToHash } from '../lib/route'

type AlbumDetailPageProps = { userId: string; albumId: string }

export function AlbumDetailPage({ userId, albumId }: AlbumDetailPageProps) {
  const { data, error, reload } = useAlbum(albumId)
  const backLink = <a href={routeToHash({ name: 'albums' })}>← Mis álbumes</a>

  if (error) {
    return (
      <main>
        {backLink}
        <p role="alert">{error.message}</p>
      </main>
    )
  }
  if (!data) {
    return (
      <main>
        {backLink}
        <p>Abriendo álbum…</p>
      </main>
    )
  }
  if (!data.album) {
    return (
      <main>
        {backLink}
        <p>Este álbum no existe o no es tuyo.</p>
      </main>
    )
  }

  return (
    <main>
      {backLink}
      <h2>{data.album.name}</h2>
      <AlbumViewer userId={userId} albumId={albumId} contents={data} onCardAdded={reload} />
    </main>
  )
}
