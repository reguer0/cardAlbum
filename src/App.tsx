import { Header } from './components/Header'
import { CardSearcher } from './components/CardSearcher'
import { ShowCards } from './components/ShowCards'
import { useCards } from './hooks/useCards'
import { supabaseEnv } from './config/env'
import { LoginForm, useAuth } from './features/auth'

function AlbumsArea() {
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
      return (
        <section aria-labelledby="albums-title">
          <h2 id="albums-title">Mis álbumes</h2>
          <p>Todavía no tienes álbumes.</p>
        </section>
      )
  }
}

function App() {
  const { cards, loading, error, searchCards } = useCards()

  return (
    <>
      <Header />
      <AlbumsArea />
      <CardSearcher onSearch={searchCards} />
      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      <ShowCards cards={cards} />
    </>
  )
}

export default App
