import { Header } from './components/Header'
import { useHashRoute } from './hooks/useHashRoute'
import { RequireSession } from './pages/RequireSession'
import { SearchPage } from './pages/SearchPage'
import { AlbumsPage } from './pages/AlbumsPage'

function App() {
  const route = useHashRoute()

  return (
    <>
      <Header />
      {route.name === 'search' ? (
        <SearchPage />
      ) : (
        <RequireSession>
          {(userId) => <AlbumsPage userId={userId} />}
        </RequireSession>
      )}
    </>
  )
}

export default App
