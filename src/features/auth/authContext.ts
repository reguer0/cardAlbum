import { createContext } from 'react'

export type AuthState =
  | { status: 'unavailable' }
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; userId: string; email: string }

export type AuthContextValue = {
  state: AuthState
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
