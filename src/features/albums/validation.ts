import type { FormErrors } from '../../hooks/useForm'

/** Igual que el check de la tabla `albums` en la migración. */
export const MAX_ALBUM_NAME_LENGTH = 40

export type AlbumNameValues = { name: string }

export function validateAlbumName({ name }: AlbumNameValues): FormErrors<AlbumNameValues> {
  const trimmed = name.trim()
  if (trimmed.length === 0) return { name: 'Ponle un nombre al álbum' }
  if (trimmed.length > MAX_ALBUM_NAME_LENGTH) {
    return { name: `El nombre puede tener como mucho ${MAX_ALBUM_NAME_LENGTH} caracteres` }
  }
  return {}
}
