import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { supabaseEnv } from '../config/env'
import type { Database } from '../types/database'

let client: SupabaseClient<Database> | null = null

/** Único cliente de Supabase. Solo se importa desde la capa `services`. */
export function getSupabase(): SupabaseClient<Database> {
  if (!supabaseEnv.ok) {
    throw new Error(`Supabase no está configurado. Falta: ${supabaseEnv.missing.join(', ')}`)
  }
  client ??= createClient<Database>(supabaseEnv.value.url, supabaseEnv.value.publishableKey)
  return client
}
