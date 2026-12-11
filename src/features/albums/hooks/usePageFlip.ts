import { useState } from 'react'

/** Hoja visible del álbum. Se limita a las hojas que existen aunque cambie su número. */
export function usePageFlip(pageCount: number) {
  const [requested, setRequested] = useState(0)
  const current = Math.min(requested, pageCount - 1)

  return {
    current,
    canGoBack: current > 0,
    canGoForward: current < pageCount - 1,
    goBack: () => setRequested(Math.max(current - 1, 0)),
    goForward: () => setRequested(Math.min(current + 1, pageCount - 1)),
  }
}
