import { describe, expect, it } from 'vitest'
import { formatShortDate } from './formatDate'

describe('formatShortDate', () => {
  it('muestra día, mes abreviado y año en español', () => {
    expect(formatShortDate('2026-12-11T10:00:00Z')).toBe('11 dic 2026')
  })
})
