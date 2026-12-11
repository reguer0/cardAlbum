import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { supabaseEnv } from '../config/env'

let client: SupabaseClient | null = null

/** Único cliente de Supabase. Solo se importa desde la capa `services`. */
export function getSupabase(): SupabaseClient {
  if (!supabaseEnv.ok) {
    throw new Error(`Supabase no está configurado. Falta: ${supabaseEnv.missing.join(', ')}`)
  }
  client ??= createClient(supabaseEnv.value.url, supabaseEnv.value.publishableKey)
  return client
}
