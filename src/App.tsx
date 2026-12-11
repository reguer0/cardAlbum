import { Header } from './components/Header'
import { useHashRoute } from './hooks/useHashRoute'
import { RequireSession } from './pages/RequireSession'
import { SearchPage } from './pages/SearchPage'

function App() {
  const route = useHashRoute()

  return (
    <>
      <Header />
      {route.name === 'search' ? (
        <SearchPage />
      ) : (
        <RequireSession>
          {() => (
            <main>
              <h2>Mis álbumes</h2>
              <p>Todavía no tienes álbumes.</p>
            </main>
          )}
        </RequireSession>
      )}
    </>
  )
}

export default App
