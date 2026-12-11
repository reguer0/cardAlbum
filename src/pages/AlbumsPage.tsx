import { AlbumList, useAlbums } from '../features/albums'

type AlbumsPageProps = { userId: string }

export function AlbumsPage({ userId }: AlbumsPageProps) {
  const { data: albums, error, isLoading } = useAlbums(userId)

  return (
    <main>
      <h2>Mis álbumes</h2>
      {isLoading && !albums && <p>Cargando álbumes…</p>}
      {error && <p role="alert">{error.message}</p>}
      {albums && <AlbumList albums={albums} />}
    </main>
  )
}
