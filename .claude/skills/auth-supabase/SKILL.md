---
name: auth-supabase
description: Implementa o modifica el inicio de sesión, el registro, la recuperación de contraseña, las rutas protegidas o los roles con Supabase Auth. Úsala para cualquier cosa de login, sesión o permisos.
---

# Autenticación con Supabase

## Arquitectura
- `src/features/auth/`
  - `AuthProvider.tsx`: un único `onAuthStateChange` que expone `{ user, session, isLoading }` por context
  - `useAuth.ts`: hook para consumir el context
  - `ProtectedRoute.tsx`: redirige a /login si no hay sesión (solo UX)
  - `api.ts`: `signIn`, `signUp`, `signOut`, `resetPassword`, `updatePassword`
  - `validation.ts`: `validateLoginForm` para email y contraseña (mínimo 8 caracteres), con los helpers de `src/lib/validation.ts`
  - El formulario usa el hook `useForm` (skill `hooks-base`)
- Perfil: tabla `public.profiles` (id = auth.users.id) creada con un trigger en el signup, con RLS.

## Reglas
- Al cerrar sesión: `supabase.auth.signOut()` + limpiar la caché de queries + redirigir.
- Los mensajes de error de login son genéricos ("Email o contraseña incorrectos"). No reveles si el email existe.
- Reset de contraseña: `resetPasswordForEmail(email, { redirectTo })` con una URL que esté en la allowlist, y una página que llame a `updateUser({ password })`.
- OAuth: `signInWithOAuth` con `redirectTo` fijo. Nunca lo tomes de un query param.
- Roles: en una tabla `user_roles` o en `app_metadata` (asignados desde el servidor). Las políticas RLS los consultan. El cliente solo los lee para mostrar u ocultar la UI.
- Backend Java o Edge Functions: reciben `Authorization: Bearer <access_token>` y lo validan (`getUser()` o verificando el JWT con la JWKS/secret de Supabase).
- Protege el login y el registro contra abuso (captcha de Supabase o rate limiting) si es una app pública.

## Tests mínimos
- Login correcto, login con error, acceso a ruta protegida sin sesión → redirige, y logout que limpia el estado.

Al terminar, lanza `revisor-seguridad`.
