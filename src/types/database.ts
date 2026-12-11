// Tipos de la base de datos con el formato de `supabase gen types typescript`.
// Escritos a mano a partir de supabase/migrations/20261211120000_albums.sql porque todavía
// no hay acceso al CLI. Cuando lo haya, regenerar con:
//   npx supabase gen types typescript --project-id xeocyqhowbvusdkmtqxx > src/types/database.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '12'
  }
  public: {
    Tables: {
      albums: {
        Row: {
          id: string
          user_id: string
          name: string
          cover_path: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          name: string
          cover_path?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          cover_path?: string | null
          created_at?: string
        }
        Relationships: []
      }
      album_cards: {
        Row: {
          id: string
          album_id: string
          user_id: string
          slot: number
          image_path: string
          created_at: string
        }
        Insert: {
          id?: string
          album_id: string
          user_id?: string
          slot: number
          image_path: string
          created_at?: string
        }
        Update: {
          id?: string
          album_id?: string
          user_id?: string
          slot?: number
          image_path?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'album_cards_album_id_fkey'
            columns: ['album_id']
            isOneToOne: false
            referencedRelation: 'albums'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
