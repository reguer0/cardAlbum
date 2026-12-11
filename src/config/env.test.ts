import { describe, expect, it } from 'vitest'
import { parseSupabaseEnv } from './env'

describe('parseSupabaseEnv', () => {
  it('devuelve la configuración cuando están las dos variables', () => {
    const result = parseSupabaseEnv({
      VITE_SUPABASE_URL: 'https://demo.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_demo',
    })

    expect(result).toEqual({ ok: true, value: { url: 'https://demo.supabase.co', publishableKey: 'sb_publishable_demo' } })
  })

  it('lista las variables que faltan', () => {
    const result = parseSupabaseEnv({})

    expect(result).toEqual({ ok: false, missing: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'] })
  })

  it('trata un valor vacío como ausente', () => {
    const result = parseSupabaseEnv({ VITE_SUPABASE_URL: '  ', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_demo' })

    expect(result).toEqual({ ok: false, missing: ['VITE_SUPABASE_URL'] })
  })
})
