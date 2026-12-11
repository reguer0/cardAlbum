import { describe, expect, it } from 'vitest'
import { flipReducer, initialFlipState, type FlipState } from './pageFlip'

const turn = (direction: 'forward' | 'back', animate = true) =>
  ({ type: 'turn', direction, pageCount: 3, animate }) as const

describe('flipReducer', () => {
  it('al pasar hoja empieza el giro sin cambiar todavía la hoja actual', () => {
    const state = flipReducer(initialFlipState, turn('forward'))

    expect(state).toEqual({ current: 0, flip: { direction: 'forward', target: 1 } })
  })

  it('al acabar el giro la hoja destino pasa a ser la actual', () => {
    const flipping: FlipState = { current: 0, flip: { direction: 'forward', target: 1 } }

    expect(flipReducer(flipping, { type: 'finish' })).toEqual({ current: 1, flip: null })
  })

  it('ignora otro giro mientras una hoja está girando', () => {
    const flipping: FlipState = { current: 0, flip: { direction: 'forward', target: 1 } }

    expect(flipReducer(flipping, turn('forward'))).toBe(flipping)
  })

  it('sin animación cambia de hoja al momento', () => {
    expect(flipReducer(initialFlipState, turn('forward', false))).toEqual({ current: 1, flip: null })
  })

  it('no pasa de la primera ni de la última hoja', () => {
    const last: FlipState = { current: 2, flip: null }

    expect(flipReducer(initialFlipState, turn('back'))).toBe(initialFlipState)
    expect(flipReducer(last, turn('forward'))).toBe(last)
  })
})
