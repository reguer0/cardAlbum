export function toError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value))
}

/** Error cuyo mensaje está escrito para el usuario. Cualquier otro error se muestra con un texto genérico. */
export class UserFacingError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = new.target.name
  }
}

export function toUserMessage(error: unknown, fallback: string): string {
  return error instanceof UserFacingError ? error.message : fallback
}
