# Arquitectura y clean code

## Estructura de carpetas
```
src/
├── api/              # Clientes y acceso a datos COMPARTIDO
│   ├── supabase.ts   #   único cliente de Supabase
│   ├── http.ts       #   cliente fetch para la API Java (token, baseURL, errores)
│   └── <recurso>.ts  #   llamadas reutilizadas por varias features
├── features/
│   └── <feature>/
│       ├── api.ts        # llamadas de ESTA feature (Supabase / Java)
│       ├── hooks/        # estado y orquestación (useX)
│       ├── components/   # UI de la feature
│       ├── validation.ts # type guards y validadores de la feature
│       ├── types.ts
│       └── index.ts      # API pública de la feature (lo único que se importa desde fuera)
├── components/ui/    # componentes genéricos sin lógica de negocio (Button, Modal...)
├── hooks/            # hooks genéricos: useAsync, useMutation, useForm, useDebounce... (skill hooks-base)
├── lib/              # utilidades puras sin React ni red (validation.ts, formatPrice, dates...)
├── config/           # env.ts (variables validadas), constantes globales
├── types/            # tipos compartidos y database.ts generado
└── pages|routes/     # composición de pantallas: montan features, no contienen lógica
```
Si el proyecto ya tiene otra estructura, respétala y sigue estos mismos principios.

## Capas y responsabilidades
| Capa | Hace | NUNCA hace |
|---|---|---|
| `components/` | Pintar UI, recibir props, emitir eventos | Llamar a Supabase/fetch, lógica de negocio, transformar datos |
| `hooks/` | Estado, orquestar llamadas (`useAsync`/`useMutation`), lógica de UI | Importar el cliente de Supabase directamente, JSX |
| `api.ts` / `src/api/` | Llamadas de red, mapear respuesta → tipos de dominio, validar con type guards | Estado de React, lógica de UI |
| `lib/` | Funciones puras y testeables | Efectos, red, React |
| `pages/` | Componer features y layouts | Lógica, llamadas |

**Dirección de dependencias:** `pages → features → (components/ui, hooks, api, lib, types)`.
- `lib/` y `components/ui/` no importan nada de `features/`.
- Una feature no importa las tripas de otra: solo lo que exporte su `index.ts`.
- El cliente de Supabase solo se importa en `api.ts` y en `src/api/`.

## Flujo de datos
`Componente → hook (useX) → api.ts → Supabase / API Java`
- La capa `api` devuelve datos ya validados y tipados (o lanza un error tipado). El resto de la app no sabe si los datos vienen de Supabase o de Java.
- Los nombres de columnas de la BD (snake_case) se convierten a tipos de dominio (camelCase) en la capa `api` si difieren.

## No repetir (DRY) y reutilizar
- **Antes de escribir código, busca** (Grep) si ya existe un componente, hook, utilidad o llamada que lo haga. Reutiliza o extiende antes de crear.
- Si una lógica aparece por **segunda vez**, extráela:
  - UI repetida → componente en `components/ui/` (o en la feature si solo la usa ella).
  - Lógica con estado repetida → hook en `hooks/`.
  - Cálculo o formateo repetido → función pura en `lib/`.
  - Llamada repetida → `src/api/`.
- No abstraigas "por si acaso": extrae cuando haya repetición real o una responsabilidad clara. Una abstracción mala es peor que algo de duplicación.

## Dependencias: cero librerías nuevas
- La base es React + TypeScript + APIs del navegador + el SDK de Supabase. **No instales paquetes** (npm/pnpm/yarn add).
- Lo que suele resolverse con una librería se hace con piezas propias pequeñas (skill `hooks-base`):
  - Datos del servidor → `useAsync` / `useMutation` (en vez de TanStack Query / SWR)
  - Formularios → `useForm` + validador (en vez de react-hook-form)
  - Validación → type guards en `src/lib/validation.ts` (en vez de zod)
  - Fechas → `Intl.DateTimeFormat` / `Date` (en vez de date-fns / moment)
  - Estado global → Context + `useReducer` (en vez de Redux / Zustand)
  - Utilidades (debounce, groupBy...) → funciones en `lib/` (en vez de lodash)
- Si algo de verdad necesita una librería (por ejemplo `@stripe/stripe-js` o un editor de texto enriquecido), **para y pregunta** explicando por qué no basta con código propio.

## Clean code
- **Una responsabilidad** por función, hook, componente y fichero. Si para describirlo necesitas "y", divídelo.
- **Nombres que expliquen la intención**: `getActiveRentals`, no `getData`. Funciones con verbo y booleanos con `is`, `has` o `can`.
- **Funciones cortas** (unas 40 líneas como máximo), con 3 parámetros como mucho (si hay más, un objeto) y como mucho 3 niveles de anidación. Usa early return.
- **Sin números ni strings mágicos**: constantes con nombre en `config/` o al inicio del módulo.
- **Variables de entorno** solo a través de `config/env.ts` (validado al arrancar). Nunca `import.meta.env` disperso por el código.
- **Errores**: tratamiento uniforme (un tipo `AppError` o similar). Nunca se tragan en silencio.
- **Comentarios**: explican el *por qué*, no el *qué*. Si el código necesita un comentario para entenderse, renómbralo o divídelo.
- **Sin código muerto**: nada de imports sin usar, código comentado ni TODOs sin contexto.
- **Inmutabilidad**: no mutes props ni estado. Usa `const` por defecto.
- **Coherencia**: sigue los patrones que ya existen en el repo aunque prefieras otros. Si propones un cambio de patrón, pregúntalo antes.
