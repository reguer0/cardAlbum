import { describe, expect, it } from 'vitest'
import { swipeDirection } from './swipe'

describe('swipeDirection', () => {
  it('arrastrar a la izquierda pasa hacia delante', () => {
    expect(swipeDirection(-80, 5)).toBe('forward')
  })

  it('arrastrar a la derecha vuelve atrás', () => {
    expect(swipeDirection(80, -5)).toBe('back')
  })

  it('un arrastre corto no cuenta', () => {
    expect(swipeDirection(-30, 0)).toBeNull()
  })

  it('un gesto más vertical que horizontal es scroll, no pasar hoja', () => {
    expect(swipeDirection(-60, 90)).toBeNull()
  })
})
