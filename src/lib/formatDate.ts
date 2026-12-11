const shortDate = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })

/** "2026-12-11T10:00:00Z" → "11 dic 2026" */
export function formatShortDate(isoDate: string): string {
  return shortDate.format(new Date(isoDate))
}
