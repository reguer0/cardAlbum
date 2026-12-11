import { Header } from './components/Header'
import { CardSearcher } from './components/CardSearcher'
import { ShowCards } from './components/ShowCards'
import { useCards } from './hooks/useCards'
import { supabaseEnv } from './config/env'

function App() {
  const { cards, loading, error, searchCards } = useCards()

  return (
    <>
      <Header />
      {!supabaseEnv.ok && (
        <p role="alert">
          Los álbumes no están disponibles: falta configurar Supabase ({supabaseEnv.missing.join(', ')}).
        </p>
      )}
      <CardSearcher onSearch={searchCards} />
      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      <ShowCards cards={cards} />
    </>
  )
}

export default App