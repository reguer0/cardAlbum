-- Álbumes de cartas: cada usuario solo ve y modifica lo suyo.
-- Las fotos viven en el bucket privado `cards`, en la ruta <user_id>/<album_id>/<fichero>.

create table public.albums (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  cover_path text check (
    cover_path is null
    or (split_part(cover_path, '/', 1) = user_id::text and char_length(cover_path) <= 300)
  ),
  created_at timestamptz not null default now()
);

alter table public.albums enable row level security;

create policy "albums_select_own" on public.albums
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "albums_insert_own" on public.albums
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "albums_update_own" on public.albums
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "albums_delete_own" on public.albums
  for delete to authenticated using ((select auth.uid()) = user_id);

create index albums_user_id_created_at_idx on public.albums (user_id, created_at desc);

create table public.album_cards (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- 900 huecos = 100 hojas de 9: tope para que una cuenta no pueda llenar la tabla sin límite.
  slot integer not null check (slot >= 0 and slot < 900),
  image_path text not null check (
    split_part(image_path, '/', 1) = user_id::text
    and split_part(image_path, '/', 2) = album_id::text
    and char_length(image_path) <= 300
  ),
  created_at timestamptz not null default now(),
  unique (album_id, slot)
);

alter table public.album_cards enable row level security;

-- Sin política de update: una carta colocada no se edita (fuera de alcance por ahora).
create policy "album_cards_select_own" on public.album_cards
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "album_cards_insert_own" on public.album_cards
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.albums a
      where a.id = album_id and a.user_id = (select auth.uid())
    )
  );
create policy "album_cards_delete_own" on public.album_cards
  for delete to authenticated using ((select auth.uid()) = user_id);

create index album_cards_user_id_idx on public.album_cards (user_id);

-- Permisos por columna: el cliente no puede fijar id, user_id ni created_at, y las cartas no se editan.
revoke insert, update on public.albums from anon, authenticated;
grant insert (name, cover_path) on public.albums to authenticated;
grant update (name, cover_path) on public.albums to authenticated;

revoke insert, update on public.album_cards from anon, authenticated;
grant insert (album_id, slot, image_path) on public.album_cards to authenticated;

-- Storage: bucket privado, 1 MB por foto (ya llegan reducidas a ~150 KB) y solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cards', 'cards', false, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "cards_storage_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'cards' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- Solo se sube a <propio uid>/<álbum propio>/<fichero>, y como mucho 900 fotos por álbum
-- (los mismos huecos que admite album_cards), para que no se pueda llenar el bucket sin límite.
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
    and (
      select count(*) from storage.objects o
      where o.bucket_id = 'cards' and o.name like (storage.foldername(name))[1] || '/' || (storage.foldername(name))[2] || '/%'
    ) < 900
  );
create policy "cards_storage_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cards' and (storage.foldername(name))[1] = (select auth.uid())::text);
