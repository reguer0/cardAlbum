import type { Session } from '@supabase/supabase-js'
import { getSupabase } from './supabaseClient'

export class AuthError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'AuthError'
  }
}

// Mensajes genéricos a propósito: no revelan si un email ya tiene cuenta.
const SIGN_IN_ERROR = 'Email o contraseña incorrectos.'
const SIGN_UP_ERROR = 'No se ha podido crear la cuenta. Inténtalo de nuevo.'
const SIGN_OUT_ERROR = 'Se ha cerrado la sesión en este dispositivo, pero no se ha podido cerrar en los demás.'

export type SignUpResult = { needsEmailConfirmation: boolean }

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw new AuthError(SIGN_IN_ERROR, { cause: error })
}

export async function signUp(email: string, password: string): Promise<SignUpResult> {
  const { data, error } = await getSupabase().auth.signUp({
    email: email.trim(),
    password,
    // Debe estar en la lista de Redirect URLs de Supabase (Authentication → URL Configuration).
    options: { emailRedirectTo: window.location.origin },
  })
  if (error) throw new AuthError(SIGN_UP_ERROR, { cause: error })
  return { needsEmailConfirmation: data.session === null }
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut()
  if (!error) return
  // Si el servidor falla, Supabase no borra los tokens locales: los borramos igualmente
  // para que nadie herede la sesión en un dispositivo compartido.
  await getSupabase().auth.signOut({ scope: 'local' })
  throw new AuthError(SIGN_OUT_ERROR, { cause: error })
}

/** Avisa con la sesión actual al suscribirse y en cada cambio. Devuelve la función para desuscribirse. */
export function onSessionChange(listener: (session: Session | null) => void): () => void {
  const { data } = getSupabase().auth.onAuthStateChange((_event, session) => {
    listener(session)
  })
  return () => {
    data.subscription.unsubscribe()
  }
}
