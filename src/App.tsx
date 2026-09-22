import { Header } from './components/Header'
import { CardSearcher } from './components/CardSearcher'
import { ShowCards } from './components/ShowCards'
import { useCards } from './hooks/useCards'

function App() {
  const { cards, loading, error, searchCards } = useCards()

  return (
    <>
      <Header />
      <CardSearcher onSearch={searchCards} />
      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      <ShowCards cards={cards} />
    </>
  )
}

export default App