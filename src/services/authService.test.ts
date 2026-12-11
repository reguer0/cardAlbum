import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthError, signIn, signOut, signUp } from './authService'

const auth = {
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
}

vi.mock('./supabaseClient', () => ({
  getSupabase: () => ({ auth }),
}))

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('window', { location: { origin: 'http://localhost:5173' } })
})

describe('signIn', () => {
  it('envía el email sin espacios', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: null })

    await signIn('  ash@pueblo-paleta.es ', 'pikachu25')

    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'ash@pueblo-paleta.es', password: 'pikachu25' })
  })

  it('lanza un error genérico si las credenciales fallan', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: new Error('Invalid login credentials') })

    await expect(signIn('ash@pueblo-paleta.es', 'mala-clave')).rejects.toThrow(
      new AuthError('Email o contraseña incorrectos.'),
    )
  })
})

describe('signUp', () => {
  it('indica que falta confirmar el email cuando no hay sesión', async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null })

    const result = await signUp('ash@pueblo-paleta.es', 'pikachu25')

    expect(result).toEqual({ needsEmailConfirmation: true })
  })

  it('redirige la confirmación al origen de la app', async () => {
    auth.signUp.mockResolvedValue({ data: { session: {} }, error: null })

    await signUp('ash@pueblo-paleta.es', 'pikachu25')

    expect(auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ options: { emailRedirectTo: 'http://localhost:5173' } }),
    )
  })
})

describe('signOut', () => {
  it('borra la sesión local aunque el servidor falle', async () => {
    auth.signOut.mockResolvedValueOnce({ error: new Error('500') }).mockResolvedValueOnce({ error: null })

    await expect(signOut()).rejects.toThrow(AuthError)
    expect(auth.signOut).toHaveBeenLastCalledWith({ scope: 'local' })
  })
})
