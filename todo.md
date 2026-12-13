# TODO — cardAlbum

Lo que queda pendiente tras implementar la feature de álbumes (T0.1–T4.2, rama `dev`).
Plan completo: https://claude.ai/artifact/ShQuHQtzoSbgrHf7yMyzet

## 1. Bloqueado: necesita acción del usuario
- [x] Crear dos usuarios de prueba ya confirmados en Supabase (Authentication → Users → Add user, con *Auto Confirm*):
  - `prueba1@cardalbum.test`
  - `prueba2@cardalbum.test`
- [ ] Ajustes del panel de Supabase:
  - [ ] Authentication → URL Configuration: *Site URL* y *Redirect URLs* = `http://localhost:5173` (y la URL de producción cuando exista).
  - [ ] Mantener activado *Confirm email*.
  - [ ] Longitud mínima de contraseña: 8 (igual que la validación del cliente).

## 2. Pruebas
- [ ] Prueba de punta a punta contra Supabase con los usuarios de prueba:
  - [ ] Crear un álbum y que aparezca en la lista con su fecha.
  - [ ] Subir una foto a un hueco vacío y que se vea (URL firmada).
  - [ ] Subir a un hueco ocupado da "Ese hueco ya tiene una carta.".
  - [ ] Aislamiento: `prueba2` no ve ni puede leer los álbumes ni las fotos de `prueba1`.
  - [ ] Borrar los datos de prueba al terminar.
- [ ] **T5.1** Probar desde el móvil (http://192.168.1.40:5173 con `npm run dev -- --host`): subir foto con la cámara, deslizar hojas, ver la animación. Actualizar la fila T5.1 en el doc del plan.

## 3. Diseño visual (tarea nueva, no estaba en el plan)
- [x] Estilo común para toda la app: cabecera y navegación, login/registro, botones, mensajes de error y de carga, página del buscador.
- [x] Sustituir `src/index.css` (plantilla de Vite) por variables de color propias.
- [x] Hacer que `albums.css` y `viewer.css` usen esas variables (ahora tienen colores fijos y desentonan en modo claro).
- [x] Borrar `src/App.css` (plantilla de Vite, no se importa).

## 4. Mejoras técnicas
- [ ] Regenerar los tipos con la CLI y sustituir los escritos a mano:
  `npx supabase gen types typescript --project-id xeocyqhowbvusdkmtqxx > src/types/database.ts`
- [ ] Storage: el recuento de `private.count_own_album_photos` no usa índice (añadir un filtro `like '<uid>/<álbum>/%'` en una migración nueva).
- [ ] Storage: el tope de 900 fotos por álbum no es atómico (subidas en paralelo) y no hay límite de álbumes por usuario, así que el bucket puede crecer sin tope.
- [ ] Limpieza en el servidor de fotos huérfanas en Storage (si falla el borrado tras un insert fallido, la foto se queda).
- [ ] Tests de hooks y componentes con Testing Library (es una dependencia nueva: pedir aprobación antes).
- [ ] Funciones aún no previstas: borrar o mover una carta, renombrar o borrar un álbum, elegir foto de portada (la columna `cover_path` ya existe).

## 5. Documentación
- [ ] Actualizar `CLAUDE.md`: todavía dice "sin Supabase", "todavía sin tests escritos" y no recoge `src/lib`, `src/config`, `src/features`, `src/pages` ni `supabase/migrations`.
- [ ] Decidir la ubicación del cliente de Supabase: `.claude/rules/supabase.md` pide `src/api/supabase.ts`, pero el proyecto usa `src/services/supabaseClient.ts`. O se mueve, o se ajusta la regla.
