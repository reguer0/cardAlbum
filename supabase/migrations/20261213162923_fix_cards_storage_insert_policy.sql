-- La política `cards_storage_insert_own` contaba filas de storage.objects dentro de una
-- política de la propia storage.objects. Postgres vuelve a aplicar RLS a esa subconsulta y
-- falla con "infinite recursion detected in policy" (42P17), que Storage devuelve como
-- "The database schema is invalid or incompatible": ninguna foto se podía subir.
-- El recuento pasa a una función security definer, que no aplica RLS y corta la recursión.

-- Esquema no expuesto por la API de datos: sus funciones solo se usan desde políticas.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- Cuenta solo las fotos del usuario que llama (auth.uid()), nunca las de otro:
-- por eso el dueño no es un parámetro.
create or replace function private.count_own_album_photos(album_folder text)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)
  from storage.objects o
  where o.bucket_id = 'cards'
    and (storage.foldername(o.name))[1] = (select auth.uid())::text
    and (storage.foldername(o.name))[2] = album_folder
$$;

revoke all on function private.count_own_album_photos(text) from public, anon;
grant execute on function private.count_own_album_photos(text) to authenticated;

-- Mismas reglas que antes: <propio uid>/<álbum propio>/<fichero> y como mucho 900 fotos
-- por álbum (los mismos huecos que admite album_cards).
drop policy "cards_storage_insert_own" on storage.objects;
create policy "cards_storage_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'cards'
    and array_length(storage.foldername(name), 1) = 2
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.albums a
      where a.id::text = (storage.foldername(name))[2]
        and a.user_id = (select auth.uid())
    )
    and private.count_own_album_photos((storage.foldername(name))[2]) < 900
  );
