import { AlbumViewer, useAlbum } from '../features/albums'
import { routeToHash } from '../lib/route'

type AlbumDetailPageProps = { albumId: string }

export function AlbumDetailPage({ albumId }: AlbumDetailPageProps) {
  const { data, error, isLoading } = useAlbum(albumId)
  const backLink = <a href={routeToHash({ name: 'albums' })}>← Mis álbumes</a>

  if (error) {
    return (
      <main>
        {backLink}
        <p role="alert">{error.message}</p>
      </main>
    )
  }
  if (isLoading || !data) return <main>{backLink}<p>Abriendo álbum…</p></main>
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
      <AlbumViewer contents={data} />
    </main>
  )
}
