import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AlbumServiceError, addCard, createAlbum } from './albumService'

const single = vi.fn()
const insert = vi.fn(() => ({ select: () => ({ single }) }))
const bucket = { upload: vi.fn(), remove: vi.fn() }

vi.mock('./supabaseClient', () => ({
  getSupabase: () => ({
    from: () => ({ insert }),
    storage: { from: () => bucket },
  }),
}))

const cardRow = {
  id: 'card-1',
  album_id: 'album-1',
  slot: 4,
  image_path: 'user-1/album-1/foto.jpg',
  created_at: '2026-12-11T10:00:00Z',
}

const newCard = { userId: 'user-1', albumId: 'album-1', slot: 4, image: new Blob(['x'], { type: 'image/jpeg' }) }

beforeEach(() => {
  vi.clearAllMocks()
  bucket.upload.mockResolvedValue({ error: null })
  bucket.remove.mockResolvedValue({ error: null })
})

describe('createAlbum', () => {
  it('guarda el nombre sin espacios y devuelve el álbum en camelCase', async () => {
    single.mockResolvedValue({
      data: { id: 'album-1', name: 'Kanto', cover_path: null, created_at: '2026-12-11T10:00:00Z' },
      error: null,
    })

    const album = await createAlbum('  Kanto  ')

    expect(insert).toHaveBeenCalledWith({ name: 'Kanto' })
    expect(album).toEqual({ id: 'album-1', name: 'Kanto', coverPath: null, createdAt: '2026-12-11T10:00:00Z' })
  })
})

describe('addCard', () => {
  it('sube la foto dentro de la carpeta del usuario y del álbum', async () => {
    single.mockResolvedValue({ data: cardRow, error: null })

    await addCard(newCard)

    expect(bucket.upload).toHaveBeenCalledWith(
      expect.stringMatching(/^user-1\/album-1\/[\w-]+\.jpg$/),
      newCard.image,
      { contentType: 'image/jpeg' },
    )
  })

  it('no guarda la fila si la subida falla', async () => {
    bucket.upload.mockResolvedValue({ error: new Error('storage caído') })

    await expect(addCard(newCard)).rejects.toThrow('No se ha podido subir la foto.')
    expect(insert).not.toHaveBeenCalled()
  })

  it('borra la foto subida si la fila no se guarda', async () => {
    single.mockResolvedValue({ data: null, error: { code: '42501', message: 'rls' } })

    await expect(addCard(newCard)).rejects.toThrow(AlbumServiceError)
    expect(bucket.remove).toHaveBeenCalledWith([expect.stringMatching(/^user-1\/album-1\//)])
  })

  it('avisa si el hueco ya está ocupado', async () => {
    single.mockResolvedValue({ data: null, error: { code: '23505', message: 'duplicate' } })

    await expect(addCard(newCard)).rejects.toThrow('Ese hueco ya tiene una carta.')
  })
})
