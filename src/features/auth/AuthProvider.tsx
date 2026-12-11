import { useEffect, useState, type ReactNode } from 'react'
import { supabaseEnv } from '../../config/env'
import { onSessionChange, signOut } from '../../services/authService'
import { AuthContext, type AuthState } from './authContext'

type AuthProviderProps = { children: ReactNode }

const initialState: AuthState = supabaseEnv.ok ? { status: 'loading' } : { status: 'unavailable' }

/** Único punto que escucha los cambios de sesión de Supabase. */
export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>(initialState)

  useEffect(() => {
    if (!supabaseEnv.ok) return
    return onSessionChange((session) => {
      setState(
        session
          ? { status: 'signedIn', userId: session.user.id, email: session.user.email ?? '' }
          : { status: 'signedOut' },
      )
    })
  }, [])

  return <AuthContext.Provider value={{ state, signOut }}>{children}</AuthContext.Provider>
}
