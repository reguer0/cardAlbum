import { useSyncExternalStore } from 'react'
import { parseRoute, type Route } from '../lib/route'

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

const getHash = () => window.location.hash

/** Ruta actual según el hash de la URL: se mantiene al recargar y con el botón atrás. */
export function useHashRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribe, getHash))
}
