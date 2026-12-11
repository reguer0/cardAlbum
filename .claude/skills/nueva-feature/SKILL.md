---
name: nueva-feature
description: Flujo completo para implementar una funcionalidad nueva con calidad (plan, tests, implementación, revisión y verificación). Úsala cuando el usuario pida crear o añadir una feature, pantalla o flujo nuevo.
---

# Nueva feature

Sigue estos pasos en orden. No te saltes ninguno.

## 1. Entender y planificar
- Si la tarea toca más de 2-3 ficheros, BD, auth o pagos, usa el agente `planificador`.
- Enseña el plan al usuario en forma de resumen y **espera su OK** antes de escribir código.

## 2. Datos primero (si hace falta)
- Para cambios de esquema, usa la skill `supabase-migracion` (migración + RLS + tipos regenerados).

## 3. Tests primero (TDD ligero)
- Escribe los tests del comportamiento esperado (caso feliz, error y límite) y comprueba que fallan por la razón correcta.

## 4. Implementar en pasos pequeños
- Estructura: `src/features/<feature>/` con `components/`, `hooks/`, `api.ts` (llamadas a Supabase o Java), `validation.ts` (type guards y validadores) y `types.ts`.
- Primero tipos y validadores, después la capa de datos (`api.ts` + hook con `useAsync`/`useMutation`) y por último los componentes.
- Sin librerías nuevas: si hace falta un hook genérico que no existe, créalo en `src/hooks/` siguiendo la skill `hooks-base`.
- Antes de crear nada, busca qué existe ya en `src/components/ui/`, `src/hooks/`, `src/lib/` y `src/api/`, y reutilízalo.
- Respeta las capas de `.claude/rules/arquitectura.md`: los componentes no llaman a la red y la lógica va en hooks.
- Ejecuta los tests después de cada paso.

## 5. Revisar
- Lanza el agente `revisor-codigo`.
- Si la feature toca auth, datos de usuario, Storage, pagos o migraciones, lanza también `revisor-seguridad`.
- Corrige los 🔴 y 🟡. Pregunta al usuario por los 🟢.

## 6. Verificar
- `npm run typecheck && npm run lint && npm test`, todo en verde.
- Resume al usuario: qué hiciste, qué ficheros cambiaste, cómo probarlo a mano y qué queda pendiente.
