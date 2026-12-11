import { useState } from 'react'
import { useAuth } from '../features/auth'
import { toError } from '../lib/errors'

export const Header = () => {
  const { state, signOut } = useAuth()
  const [signOutError, setSignOutError] = useState<string | null>(null)

  const handleSignOut = () => {
    setSignOutError(null)
    signOut().catch((error: unknown) => setSignOutError(toError(error).message))
  }

  return (
    <header>
      <h1>CARD ALBUM</h1>
      <nav aria-label="Secciones">
        <a href="#/albumes">Álbumes</a> <a href="#/buscar">Buscar cartas</a>
      </nav>
      {state.status === 'signedIn' && (
        <div>
          <span>{state.email}</span>
          <button type="button" onClick={handleSignOut}>
            Cerrar sesión
          </button>
          {signOutError && <p role="alert">{signOutError}</p>}
        </div>
      )}
    </header>
  )
}
