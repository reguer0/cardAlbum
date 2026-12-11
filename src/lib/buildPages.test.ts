import { describe, expect, it } from 'vitest'
import type { AlbumCard } from '../types/album'
import { buildPages } from './buildPages'

const cardAt = (slot: number): AlbumCard => ({
  id: `card-${slot}`,
  albumId: 'album-1',
  slot,
  imagePath: `user/album-1/${slot}.jpg`,
  createdAt: '2026-12-11T10:00:00Z',
})

const cardsInSlots = (count: number): AlbumCard[] => Array.from({ length: count }, (_, slot) => cardAt(slot))

describe('buildPages', () => {
  it('un álbum sin cartas tiene una sola hoja vacía', () => {
    const pages = buildPages([])

    expect(pages).toHaveLength(1)
    expect(pages[0].slots.every((s) => s.card === null)).toBe(true)
  })

  it('cada hoja tiene 9 huecos numerados de forma continua', () => {
    const pages = buildPages([cardAt(0)])

    expect(pages[1].slots.map((s) => s.slot)).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17])
  })

  it('con 9 cartas hay una hoja llena y una vacía al final', () => {
    const pages = buildPages(cardsInSlots(9))

    expect(pages).toHaveLength(2)
    expect(pages[1].slots.every((s) => s.card === null)).toBe(true)
  })

  it('una carta en el hueco 13 da 3 hojas y queda en la segunda', () => {
    const pages = buildPages([cardAt(13)])

    expect(pages).toHaveLength(3)
    expect(pages[1].slots[4].card?.id).toBe('card-13')
  })

  it('deja libres los huecos sin carta de una hoja a medio llenar', () => {
    const pages = buildPages([cardAt(0), cardAt(2)])

    expect(pages[0].slots[1].card).toBeNull()
  })
})
