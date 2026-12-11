import { describe, expect, it } from 'vitest'
import { flipFaces, pagesInView, viewCount } from './spread'

describe('viewCount', () => {
  it('en una hoja hay tantas vistas como hojas', () => {
    expect(viewCount(3, 'single')).toBe(3)
  })

  it('en doble hoja la primera vista abre con la tapa y luego van de dos en dos', () => {
    expect(viewCount(3, 'spread')).toBe(2)
    expect(viewCount(4, 'spread')).toBe(3)
  })
})

describe('pagesInView', () => {
  it('la vista 0 en doble hoja muestra la tapa interior y la primera hoja', () => {
    expect(pagesInView(0, 'spread')).toEqual([-1, 0])
  })
})

describe('flipFaces', () => {
  it('en una hoja, hacia delante gira la actual sobre la siguiente', () => {
    expect(flipFaces(1, 'forward', 'single')).toEqual({ base: [2], front: 1, back: null })
  })

  it('en doble hoja, hacia delante gira la hoja derecha y su reverso es la nueva izquierda', () => {
    expect(flipFaces(1, 'forward', 'spread')).toEqual({ base: [1, 4], front: 2, back: 3 })
  })

  it('en doble hoja, hacia atrás vuelve la hoja izquierda a la derecha', () => {
    expect(flipFaces(2, 'back', 'spread')).toEqual({ base: [1, 4], front: 2, back: 3 })
  })
})
