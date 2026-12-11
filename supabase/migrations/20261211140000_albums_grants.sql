-- El proyecto no concede permisos por defecto sobre las tablas nuevas a `authenticated`
-- (la migración anterior solo concedía insert/update por columna). Sin SELECT el usuario
-- no ve sus propios álbumes. RLS sigue limitando cada fila a su dueño.
grant usage on schema public to authenticated;

grant select (id, user_id, name, cover_path, created_at), delete on public.albums to authenticated;
grant select (id, album_id, user_id, slot, image_path, created_at), delete on public.album_cards to authenticated;
