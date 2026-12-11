export type Route = { name: 'albums' } | { name: 'album'; albumId: string } | { name: 'search' }

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** `#/albumes`, `#/albumes/<uuid>` o `#/buscar`. Cualquier otra cosa lleva a la lista de álbumes. */
export function parseRoute(hash: string): Route {
  const [section, id, ...rest] = hash.replace(/^#\/?/, '').split('/')
  if (section === 'buscar' && !id) return { name: 'search' }
  if (section === 'albumes' && id && rest.length === 0 && UUID_PATTERN.test(id)) {
    return { name: 'album', albumId: id }
  }
  return { name: 'albums' }
}

export function routeToHash(route: Route): string {
  switch (route.name) {
    case 'albums':
      return '#/albumes'
    case 'album':
      return `#/albumes/${route.albumId}`
    case 'search':
      return '#/buscar'
  }
}
