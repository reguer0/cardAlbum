---
name: supabase-migracion
description: Crea una migración de Supabase segura (tabla o cambio de esquema con RLS, políticas, índices y tipos regenerados). Úsala para cualquier cambio en la base de datos.
---

# Migración de Supabase

1. Crea una migración NUEVA (nunca edites una existente):
   ```bash
   npx supabase migration new <nombre_descriptivo>
   ```

2. Plantilla para una tabla nueva:
   ```sql
   create table public.rentals (
     id uuid primary key default gen_random_uuid(),
     user_id uuid not null references auth.users(id) on delete cascade,
     title text not null check (char_length(title) between 1 and 120),
     price_cents integer not null check (price_cents >= 0),
     created_at timestamptz not null default now(),
     updated_at timestamptz not null default now()
   );

   alter table public.rentals enable row level security;

   create policy "rentals_select_own" on public.rentals
     for select to authenticated using ((select auth.uid()) = user_id);
   create policy "rentals_insert_own" on public.rentals
     for insert to authenticated with check ((select auth.uid()) = user_id);
   create policy "rentals_update_own" on public.rentals
     for update to authenticated
     using ((select auth.uid()) = user_id)
     with check ((select auth.uid()) = user_id);
   create policy "rentals_delete_own" on public.rentals
     for delete to authenticated using ((select auth.uid()) = user_id);

   create index rentals_user_id_idx on public.rentals (user_id);
   ```
   - Ajusta las políticas a la lógica real. Si algo debe ser público, crea una política `for select to anon` explícita y explica por qué.
   - Guarda los importes en céntimos (integer), nunca en float.
   - Las columnas que el usuario no debe poder cambiar (rol, estado de pago...) solo se modifican desde una Edge Function con service_role o desde un trigger.

3. Aplica la migración en local y regenera los tipos:
   ```bash
   npx supabase db reset   # solo en LOCAL; pide permiso al usuario
   npx supabase gen types typescript --local > src/types/database.ts
   ```

4. Actualiza el código que usa la tabla (tipos, `api.ts`, validadores).

5. Lanza el agente `revisor-seguridad` sobre la migración.

6. NO ejecutes `supabase db push` (subir a producción): díselo al usuario para que lo haga él.
