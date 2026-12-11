import { formatShortDate } from '../../../lib/formatDate'
import { routeToHash } from '../../../lib/route'
import type { Album } from '../../../types/album'
import { BookIcon } from './BookIcon'

type AlbumCoverProps = { album: Album }

export function AlbumCover({ album }: AlbumCoverProps) {
  return (
    <a className="album-cover" href={routeToHash({ name: 'album', albumId: album.id })}>
      <BookIcon />
      <span className="album-cover__name">{album.name}</span>
      <time className="album-cover__date" dateTime={album.createdAt}>
        {formatShortDate(album.createdAt)}
      </time>
    </a>
  )
}
