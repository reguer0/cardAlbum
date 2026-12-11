import { AlbumList, CreateAlbumForm, useAlbums } from '../features/albums'
import { toUserMessage } from '../lib/errors'

type AlbumsPageProps = { userId: string }

export function AlbumsPage({ userId }: AlbumsPageProps) {
  const { data: albums, error, isLoading, reload } = useAlbums(userId)

  return (
    <main>
      <h2>Mis álbumes</h2>
      <CreateAlbumForm onCreated={reload} />
      {isLoading && !albums && <p>Cargando álbumes…</p>}
      {error && <p role="alert">{toUserMessage(error, 'No se han podido cargar tus álbumes.')}</p>}
      {albums && <AlbumList albums={albums} />}
    </main>
  )
}
