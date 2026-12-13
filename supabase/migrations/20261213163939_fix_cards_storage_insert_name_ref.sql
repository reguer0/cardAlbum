-- En la subconsulta sobre public.albums, el `name` sin cualificar se resolvía como
-- `albums.name` (el nombre del álbum) y no como el nombre del fichero en storage.objects.
-- La comprobación de "álbum propio" daba siempre false y Storage rechazaba toda subida con
-- "new row violates row-level security policy". Se cualifica como `objects.name`.

drop policy "cards_storage_insert_own" on storage.objects;
create policy "cards_storage_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'cards'
    and array_length(storage.foldername(objects.name), 1) = 2
    and (storage.foldername(objects.name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.albums a
      where a.id::text = (storage.foldername(objects.name))[2]
        and a.user_id = (select auth.uid())
    )
    and private.count_own_album_photos((storage.foldername(objects.name))[2]) < 900
  );
