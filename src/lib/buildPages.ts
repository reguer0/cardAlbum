import type { AlbumCard } from '../types/album'

/** Como las fundas de 3 × 3 de un álbum de cartas real. */
export const SLOTS_PER_PAGE = 9

export type PageSlot = { slot: number; card: AlbumCard | null }
export type AlbumPage = { index: number; slots: PageSlot[] }

/** Hojas con alguna carta + una hoja vacía al final. */
export function countPages(cards: readonly AlbumCard[], slotsPerPage = SLOTS_PER_PAGE): number {
  if (cards.length === 0) return 1
  const lastUsedPage = Math.floor(Math.max(...cards.map((card) => card.slot)) / slotsPerPage)
  return lastUsedPage + 2
}

export function buildPages(cards: readonly AlbumCard[], slotsPerPage = SLOTS_PER_PAGE): AlbumPage[] {
  const cardsBySlot = new Map(cards.map((card) => [card.slot, card]))

  return Array.from({ length: countPages(cards, slotsPerPage) }, (_, index) => ({
    index,
    slots: Array.from({ length: slotsPerPage }, (_, position) => {
      const slot = index * slotsPerPage + position
      return { slot, card: cardsBySlot.get(slot) ?? null }
    }),
  }))
}
