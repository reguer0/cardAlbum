import { describe, expect, it } from 'vitest'
import { keyDirection } from './keyDirection'

const key = (k: string, modifiers: Partial<{ altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }> = {}) => ({
  key: k,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  ...modifiers,
})

describe('keyDirection', () => {
  it('flecha derecha pasa hacia delante e izquierda hacia atrás', () => {
    expect(keyDirection(key('ArrowRight'))).toBe('forward')
    expect(keyDirection(key('ArrowLeft'))).toBe('back')
  })

  it('ignora Alt+flecha, que es el atrás del navegador', () => {
    expect(keyDirection(key('ArrowLeft', { altKey: true }))).toBeNull()
  })

  it('ignora otras teclas', () => {
    expect(keyDirection(key('Enter'))).toBeNull()
  })
})
