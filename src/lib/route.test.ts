import { describe, expect, it } from 'vitest'
import { parseRoute, routeToHash } from './route'

const ALBUM_ID = '3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90'

describe('parseRoute', () => {
  it('sin hash muestra la lista de álbumes', () => {
    expect(parseRoute('')).toEqual({ name: 'albums' })
  })

  it('reconoce un álbum concreto', () => {
    expect(parseRoute(`#/albumes/${ALBUM_ID}`)).toEqual({ name: 'album', albumId: ALBUM_ID })
  })

  it('reconoce el buscador', () => {
    expect(parseRoute('#/buscar')).toEqual({ name: 'search' })
  })

  it('un id que no es uuid vuelve a la lista', () => {
    expect(parseRoute('#/albumes/../../otro')).toEqual({ name: 'albums' })
  })
})

describe('routeToHash', () => {
  it('es la inversa de parseRoute', () => {
    const route = { name: 'album', albumId: ALBUM_ID } as const

    expect(parseRoute(routeToHash(route))).toEqual(route)
  })
})
