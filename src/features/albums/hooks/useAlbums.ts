import { useAsync } from '../../../hooks/useAsync'
import { listAlbums } from '../../../services/albumService'

/** Álbumes del usuario, del más nuevo al más antiguo. */
export function useAlbums(userId: string) {
  return useAsync(() => listAlbums(), `albums:${userId}`)
}
