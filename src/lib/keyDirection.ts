import type { FlipDirection } from './pageFlip'

type KeyInfo = { key: string; altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }

const KEY_DIRECTIONS: Partial<Record<string, FlipDirection>> = { ArrowRight: 'forward', ArrowLeft: 'back' }

/** Solo flechas sin modificadores: Alt+flecha es atrás/adelante del navegador. */
export function keyDirection(event: KeyInfo): FlipDirection | null {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null
  return KEY_DIRECTIONS[event.key] ?? null
}

const NON_TEXT_INPUTS = ['file', 'checkbox', 'radio', 'button', 'submit', 'reset']

/** Las flechas mueven el cursor en campos de texto; en un hueco (input file) sí pasan hoja. */
export function isTextEntry(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return true
  return target instanceof HTMLInputElement && !NON_TEXT_INPUTS.includes(target.type)
}
