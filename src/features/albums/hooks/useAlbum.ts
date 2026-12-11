import { useAsync } from '../../../hooks/useAsync'
import { getAlbum, getImageUrls, listCards } from '../../../services/albumService'
import type { Album, AlbumCard } from '../../../types/album'

export type AlbumContents = {
  album: Album | null
  cards: AlbumCard[]
  imageUrls: Map<string, string>
}

async function loadAlbumContents(albumId: string): Promise<AlbumContents> {
  const [album, cards] = await Promise.all([getAlbum(albumId), listCards(albumId)])
  const imageUrls = await getImageUrls(cards.map((card) => card.imagePath))
  return { album, cards, imageUrls }
}

/** Álbum con sus cartas y las URLs firmadas de sus fotos. */
export function useAlbum(albumId: string) {
  return useAsync(() => loadAlbumContents(albumId), `album:${albumId}`)
}
