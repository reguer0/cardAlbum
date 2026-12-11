import { describe, expect, it } from 'vitest'
import { validateCredentials } from './validation'

describe('validateCredentials', () => {
  it('no devuelve errores con datos válidos', () => {
    const errors = validateCredentials({ email: 'ash@pueblo-paleta.es', password: 'pikachu25' })

    expect(errors).toEqual({ email: undefined, password: undefined })
  })

  it('marca un email sin formato válido', () => {
    const errors = validateCredentials({ email: 'ash@', password: 'pikachu25' })

    expect(errors.email).toBe('Escribe un email válido')
  })

  it('marca una contraseña de menos de 8 caracteres', () => {
    const errors = validateCredentials({ email: 'ash@pueblo-paleta.es', password: 'pika' })

    expect(errors.password).toMatch(/al menos 8/)
  })
})
