import type { FormErrors } from '../../hooks/useForm'
import { isEmail } from '../../lib/validation'

export const MIN_PASSWORD_LENGTH = 8

export type Credentials = { email: string; password: string }

export function validateCredentials(values: Credentials): FormErrors<Credentials> {
  return {
    email: isEmail(values.email) ? undefined : 'Escribe un email válido',
    password:
      values.password.length >= MIN_PASSWORD_LENGTH
        ? undefined
        : `La contraseña necesita al menos ${MIN_PASSWORD_LENGTH} caracteres`,
  }
}
