import { describe, expect, it } from 'vitest'
import { currentView, flipReducer, initialFlipState, type FlipState } from './pageFlip'
import type { ViewLayout } from './spread'

const turn = (direction: 'forward' | 'back', { animate = true, layout = 'single' as ViewLayout, pageCount = 3 } = {}) =>
  ({ type: 'turn', direction, layout, pageCount, animate }) as const

describe('flipReducer', () => {
  it('al pasar hoja empieza el giro sin cambiar todavía la hoja actual', () => {
    const state = flipReducer(initialFlipState, turn('forward'))

    expect(state).toEqual({
      page: 0,
      flip: { direction: 'forward', layout: 'single', fromView: 0, targetView: 1 },
    })
  })

  it('al acabar el giro la hoja destino pasa a ser la actual', () => {
    const flipping = flipReducer(initialFlipState, turn('forward'))

    expect(flipReducer(flipping, { type: 'finish' })).toEqual({ page: 1, flip: null })
  })

  it('ignora otro giro mientras una hoja está girando', () => {
    const flipping = flipReducer(initialFlipState, turn('forward'))

    expect(flipReducer(flipping, turn('forward'))).toBe(flipping)
  })

  it('sin animación cambia de hoja al momento', () => {
    expect(flipReducer(initialFlipState, turn('forward', { animate: false }))).toEqual({ page: 1, flip: null })
  })

  it('no pasa de la primera ni de la última hoja', () => {
    const last: FlipState = { page: 2, flip: null }

    expect(flipReducer(initialFlipState, turn('back'))).toBe(initialFlipState)
    expect(flipReducer(last, turn('forward'))).toBe(last)
  })

  it('un giro empezado con otra disposición no bloquea el siguiente', () => {
    const singleFlip = flipReducer(initialFlipState, turn('forward', { pageCount: 5 }))

    const state = flipReducer(singleFlip, turn('forward', { layout: 'spread', pageCount: 5 }))

    expect(state.flip).toMatchObject({ layout: 'spread', fromView: 0, targetView: 1 })
  })

  it('en doble hoja, al acabar el giro la hoja actual es la izquierda de la vista nueva', () => {
    const flipping = flipReducer(initialFlipState, turn('forward', { layout: 'spread', pageCount: 5 }))

    expect(flipReducer(flipping, { type: 'finish' }).page).toBe(1)
  })
})

describe('currentView', () => {
  it('mantiene la hoja al pasar de una hoja a dos', () => {
    const onPage4: FlipState = { page: 4, flip: null }

    expect(currentView(onPage4, 'single', 6)).toBe(4)
    expect(currentView(onPage4, 'spread', 6)).toBe(2)
  })

  it('se limita a las vistas que existen', () => {
    expect(currentView({ page: 9, flip: null }, 'single', 3)).toBe(2)
  })
})
