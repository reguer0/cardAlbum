import { Header } from './components/Header'
import { useHashRoute } from './hooks/useHashRoute'
import type { Route } from './lib/route'
import { AlbumDetailPage } from './pages/AlbumDetailPage'
import { AlbumsPage } from './pages/AlbumsPage'
import { RequireSession } from './pages/RequireSession'
import { SearchPage } from './pages/SearchPage'

function renderPrivateRoute(route: Exclude<Route, { name: 'search' }>, userId: string) {
  return route.name === 'album' ? (
    <AlbumDetailPage key={route.albumId} userId={userId} albumId={route.albumId} />
  ) : (
    <AlbumsPage userId={userId} />
  )
}

function App() {
  const route = useHashRoute()

  return (
    <>
      <Header />
      {route.name === 'search' ? (
        <SearchPage />
      ) : (
        <RequireSession>{(userId) => renderPrivateRoute(route, userId)}</RequireSession>
      )}
    </>
  )
}

export default App
