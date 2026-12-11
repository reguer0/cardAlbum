import { useCallback, useState } from 'react'
import { toError } from '../lib/errors'

export type MutationResult<R> = { ok: true; data: R } | { ok: false; error: Error }

/** No lanza: devuelve `{ ok, data | error }` y expone el último error para la UI. */
export function useMutation<I, R>(fn: (input: I) => Promise<R>) {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | undefined>()

  const mutate = useCallback(
    async (input: I): Promise<MutationResult<R>> => {
      setIsPending(true)
      setError(undefined)
      try {
        return { ok: true, data: await fn(input) }
      } catch (e) {
        const err = toError(e)
        setError(err)
        return { ok: false, error: err }
      } finally {
        setIsPending(false)
      }
    },
    [fn],
  )

  return { mutate, isPending, error }
}
