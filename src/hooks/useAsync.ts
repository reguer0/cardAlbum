import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import { toError } from '../lib/errors'

type Result<T> = { key: string; data?: T; error?: Error }

/**
 * Ejecuta `fn` cuando cambia `key` (que identifica sus parámetros, p. ej. `cards:${albumId}`).
 * Ignora la respuesta anterior si cambia la key o se desmonta el componente.
 * Mientras recarga, y si la recarga falla, mantiene los datos anteriores en `data`.
 */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, key: string | null) {
  const [result, setResult] = useState<Result<T> | null>(null)
  const [version, setVersion] = useState(0)
  const fullKey = key === null ? null : `${key}#${String(version)}`
  // `fn` cambia en cada render; el efecto solo debe repetirse cuando cambia `key`.
  const run = useEffectEvent(fn)

  useEffect(() => {
    if (fullKey === null) return
    const controller = new AbortController()
    run(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ key: fullKey, data })
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setResult((prev) => ({ key: fullKey, data: prev?.data, error: toError(error) }))
      },
    )
    return () => {
      controller.abort()
    }
  }, [fullKey])

  const isLoading = fullKey !== null && result?.key !== fullKey
  const reload = useCallback(() => {
    setVersion((v) => v + 1)
  }, [])

  return {
    data: fullKey === null ? undefined : result?.data,
    error: isLoading || fullKey === null ? undefined : result?.error,
    isLoading,
    reload,
  }
}
