import { CardSearcher } from '../components/CardSearcher'
import { ShowCards } from '../components/ShowCards'
import { useCards } from '../hooks/useCards'

export function SearchPage() {
  const { cards, loading, error, searchCards } = useCards()

  return (
    <main>
      <CardSearcher onSearch={searchCards} />
      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      <ShowCards cards={cards} />
    </main>
  )
}
