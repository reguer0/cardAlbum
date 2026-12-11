import type { ReactNode } from 'react'
import { supabaseEnv } from '../config/env'
import { LoginForm, useAuth } from '../features/auth'

type RequireSessionProps = { children: (userId: string) => ReactNode }

/** Solo UX: la protección real de los datos es RLS en Supabase. */
export function RequireSession({ children }: RequireSessionProps) {
  const { state } = useAuth()

  switch (state.status) {
    case 'unavailable':
      return (
        <p role="alert">
          Los álbumes no están disponibles: falta configurar Supabase (
          {supabaseEnv.ok ? '' : supabaseEnv.missing.join(', ')}).
        </p>
      )
    case 'loading':
      return <p>Cargando sesión…</p>
    case 'signedOut':
      return <LoginForm />
    case 'signedIn':
      return children(state.userId)
  }
}
