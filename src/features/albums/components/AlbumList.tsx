import type { Album } from '../../../types/album'
import { AlbumCover } from './AlbumCover'
import './albums.css'

type AlbumListProps = { albums: readonly Album[] }

export function AlbumList({ albums }: AlbumListProps) {
  if (albums.length === 0) {
    return <p>Todavía no tienes álbumes. Crea el primero para empezar a guardar tus cartas.</p>
  }

  return (
    <ul className="album-list">
      {albums.map((album) => (
        <li key={album.id}>
          <AlbumCover album={album} />
        </li>
      ))}
    </ul>
  )
}
