import { UserFacingError } from '../lib/errors'
import type { Album, AlbumCard } from '../types/album'
import type { Database } from '../types/database'
import { getSupabase } from './supabaseClient'

type Tables = Database['public']['Tables']
type AlbumRow = Pick<Tables['albums']['Row'], 'id' | 'name' | 'cover_path' | 'created_at'>
type CardRow = Pick<Tables['album_cards']['Row'], 'id' | 'album_id' | 'slot' | 'image_path' | 'created_at'>

const ALBUM_COLUMNS = 'id, name, cover_path, created_at'
const CARD_COLUMNS = 'id, album_id, slot, image_path, created_at'
const BUCKET = 'cards'
const SIGNED_URL_TTL_SECONDS = 60 * 60
const UNIQUE_VIOLATION = '23505'

export class AlbumServiceError extends UserFacingError {}

const toAlbum = (row: AlbumRow): Album => ({
  id: row.id,
  name: row.name,
  coverPath: row.cover_path,
  createdAt: row.created_at,
})

const toAlbumCard = (row: CardRow): AlbumCard => ({
  id: row.id,
  albumId: row.album_id,
  slot: row.slot,
  imagePath: row.image_path,
  createdAt: row.created_at,
})

export async function listAlbums(): Promise<Album[]> {
  const { data, error } = await getSupabase()
    .from('albums')
    .select(ALBUM_COLUMNS)
    .order('created_at', { ascending: false })
  if (error) throw new AlbumServiceError('No se han podido cargar tus álbumes.', { cause: error })
  return data.map(toAlbum)
}

export async function getAlbum(albumId: string): Promise<Album | null> {
  const { data, error } = await getSupabase().from('albums').select(ALBUM_COLUMNS).eq('id', albumId).maybeSingle()
  if (error) throw new AlbumServiceError('No se ha podido cargar el álbum.', { cause: error })
  return data ? toAlbum(data) : null
}

export async function createAlbum(name: string): Promise<Album> {
  const { data, error } = await getSupabase()
    .from('albums')
    .insert({ name: name.trim() })
    .select(ALBUM_COLUMNS)
    .single()
  if (error) throw new AlbumServiceError('No se ha podido crear el álbum.', { cause: error })
  return toAlbum(data)
}

export async function listCards(albumId: string): Promise<AlbumCard[]> {
  const { data, error } = await getSupabase()
    .from('album_cards')
    .select(CARD_COLUMNS)
    .eq('album_id', albumId)
    .order('slot')
  if (error) throw new AlbumServiceError('No se han podido cargar las cartas.', { cause: error })
  return data.map(toAlbumCard)
}

export type NewCard = { userId: string; albumId: string; slot: number; image: Blob }

/** Sube la foto y guarda la carta. Si la fila no se guarda, borra la foto para no dejarla huérfana. */
export async function addCard({ userId, albumId, slot, image }: NewCard): Promise<AlbumCard> {
  const supabase = getSupabase()
  // Sin crypto.randomUUID: no existe fuera de HTTPS, p. ej. al probar desde el móvil por la IP local.
  const path = `${userId}/${albumId}/${slot}-${Date.now()}.jpg`

  const upload = await supabase.storage.from(BUCKET).upload(path, image, { contentType: 'image/jpeg' })
  if (upload.error) throw new AlbumServiceError('No se ha podido subir la foto.', { cause: upload.error })

  const { data, error } = await supabase
    .from('album_cards')
    .insert({ album_id: albumId, slot, image_path: path })
    .select(CARD_COLUMNS)
    .single()
  if (!error) return toAlbumCard(data)

  const removal = await supabase.storage.from(BUCKET).remove([path])
  const message =
    error.code === UNIQUE_VIOLATION ? 'Ese hueco ya tiene una carta.' : 'No se ha podido guardar la carta.'
  // Si tampoco se pudo borrar la foto, queda en `cause` para depurar: la limpieza definitiva es del servidor.
  const cause = removal.error ? new AggregateError([error, removal.error], 'Foto huérfana en Storage') : error
  throw new AlbumServiceError(message, { cause })
}

/** URLs firmadas (caducan en 1 hora) para mostrar fotos del bucket privado. */
export async function getImageUrls(paths: readonly string[]): Promise<Map<string, string>> {
  if (paths.length === 0) return new Map()
  const { data, error } = await getSupabase().storage.from(BUCKET).createSignedUrls([...paths], SIGNED_URL_TTL_SECONDS)
  if (error) throw new AlbumServiceError('No se han podido cargar las fotos.', { cause: error })

  const urls = new Map<string, string>()
  for (const item of data) {
    if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl)
  }
  return urls
}
