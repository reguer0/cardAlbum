# Supabase

- Un único cliente de Supabase en `src/api/supabase.ts` (solo se importa desde la capa `api`), tipado con `createClient<Database>()`.
- En el frontend, solo la `anon`/`publishable` key. La `service_role` key NUNCA en el cliente, ni en variables `VITE_*` o `NEXT_PUBLIC_*`.
- Todas las tablas del esquema `public` tienen RLS activado, con políticas explícitas por operación (select, insert, update, delete).
- En las políticas, usa `(select auth.uid())` (con select, por rendimiento) y comprueba la propiedad (`user_id = (select auth.uid())`).
- Los cambios de esquema SIEMPRE se hacen con una migración nueva en `supabase/migrations/`. Nunca edites una migración ya aplicada ni cambies el esquema desde el dashboard sin migración.
- Después de cada migración, regenera los tipos (`supabase gen types typescript`).
- Comprueba siempre `error` en cada llamada (`const { data, error } = await ...`) y gestiónalo.
- Selecciona solo las columnas necesarias (`select('id, name')`), no `select('*')` en código de producción.
- La lógica sensible (pagos, roles, emails, llamadas con secretos) va en Edge Functions o en el backend, nunca en el cliente.
- Storage: buckets privados por defecto, con políticas RLS en `storage.objects`. Usa URLs firmadas para los ficheros privados. Valida el tipo y el tamaño de los ficheros.
- Índices en las columnas que se usan en filtros y políticas (`user_id`, claves foráneas).
