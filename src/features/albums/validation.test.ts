import { describe, expect, it } from 'vitest'
import { validateAlbumName } from './validation'

describe('validateAlbumName', () => {
  it('acepta un nombre normal', () => {
    expect(validateAlbumName({ name: 'Kanto' })).toEqual({})
  })

  it('rechaza un nombre vacío o solo con espacios', () => {
    expect(validateAlbumName({ name: '   ' }).name).toBe('Ponle un nombre al álbum')
  })

  it('rechaza más de 40 caracteres sin contar los espacios de los extremos', () => {
    expect(validateAlbumName({ name: ` ${'a'.repeat(40)} ` })).toEqual({})
    expect(validateAlbumName({ name: 'a'.repeat(41) }).name).toMatch(/como mucho 40/)
  })
})
