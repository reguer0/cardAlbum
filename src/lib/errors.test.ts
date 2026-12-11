import { describe, expect, it } from 'vitest'
import { UserFacingError, toUserMessage } from './errors'

describe('toUserMessage', () => {
  it('muestra el mensaje de un error pensado para el usuario', () => {
    expect(toUserMessage(new UserFacingError('Ese hueco ya tiene una carta.'), 'Algo ha fallado.')).toBe(
      'Ese hueco ya tiene una carta.',
    )
  })

  it('oculta los detalles de cualquier otro error', () => {
    expect(toUserMessage(new TypeError('crypto.randomUUID is not a function'), 'Algo ha fallado.')).toBe(
      'Algo ha fallado.',
    )
  })
})
