# Seguridad y autenticación

- Nunca te fíes del cliente: roles, precios, permisos e importes se validan en el servidor (RLS, Edge Function o API).
- Auth con Supabase Auth. En el servidor y en las Edge Functions, verifica al usuario con `supabase.auth.getUser()` (valida el JWT). `getSession()` solo sirve en el cliente para la UI.
- Los roles y permisos se guardan en tablas o en `app_metadata` (que el usuario no puede editar). Nunca en `user_metadata` para decidir permisos.
- Escucha `onAuthStateChange` en un único sitio (provider de auth) y limpia los datos en caché al cerrar sesión.
- Contraseñas, reset y magic links: usa los flujos de Supabase. No implementes tu propio hashing ni tus propios tokens.
- Las URLs de redirección (OAuth, reset) deben estar en la allowlist de Supabase. No aceptes redirects arbitrarios desde parámetros de la URL.
- No registres en logs ni muestres tokens, contraseñas, emails completos ni datos personales.
- Si una variable de entorno es nueva, añádela a `.env.example` con un valor ficticio. Nunca toques `.env`.
- Las llamadas al backend Java envían el JWT de Supabase en `Authorization: Bearer`, y el backend lo valida.
- Las entradas del usuario se validan (validadores de `src/lib/validation.ts` en el cliente y otra vez en el servidor). Nada de SQL construido concatenando strings.
- Los mensajes de error que ve el usuario son genéricos. El detalle va al log del servidor.
