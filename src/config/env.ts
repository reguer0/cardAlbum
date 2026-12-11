export type SupabaseEnv = { url: string; publishableKey: string }

export type SupabaseEnvResult =
  | { ok: true; value: SupabaseEnv }
  | { ok: false; missing: string[] }

const readString = (source: Record<string, unknown>, name: string): string | undefined => {
  const value = source[name]
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

export function parseSupabaseEnv(source: Record<string, unknown>): SupabaseEnvResult {
  const url = readString(source, 'VITE_SUPABASE_URL')
  const publishableKey = readString(source, 'VITE_SUPABASE_PUBLISHABLE_KEY')
  if (url && publishableKey) return { ok: true, value: { url, publishableKey } }

  const missing = [
    ...(url ? [] : ['VITE_SUPABASE_URL']),
    ...(publishableKey ? [] : ['VITE_SUPABASE_PUBLISHABLE_KEY']),
  ]
  return { ok: false, missing }
}

/** No lanza al importar: así el buscador de cartas sigue funcionando sin Supabase configurado. */
export const supabaseEnv = parseSupabaseEnv(import.meta.env)

export const pokemonTcgApiKey = readString(import.meta.env, 'VITE_POKEMON_TCG_API_KEY')
