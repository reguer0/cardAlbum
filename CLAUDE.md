# cardAlbum

Aplicación web para buscar y ver cartas de Pokémon TCG. Consulta la API pública de pokemontcg.io y muestra las cartas en una cuadrícula con un buscador por nombre.

## Stack
- Frontend: React 19.2 + TypeScript 6.0 (strict) + Vite 8 (`@vitejs/plugin-react`)
- Datos: API externa Pokémon TCG (`https://api.pokemontcg.io/v2/cards`). API key opcional en `VITE_POKEMON_TCG_API_KEY`.
- Backend propio: ninguno todavía (sin Supabase ni API Java).
- Lint: ESLint 10 (flat config) con `typescript-eslint`, `react-hooks` y `react-refresh`.
- Tests: Vitest 4 (todavía sin tests escritos).
- Dependencias: React + TS + APIs del navegador. Sin librerías nuevas sin aprobación (ver `.claude/rules/arquitectura.md`).

## Comandos
- `npm run dev`: servidor de desarrollo
- `npm run build`: `tsc -b` + build de Vite
- `npm run preview`: sirve el build
- `npm run lint`: ESLint
- `npm run typecheck`: comprobación de tipos (`tsc -b --noEmit`)
- `npm test`: tests con Vitest (`vitest run`)

## Estructura
- `src/App.tsx`: composición de la página (Header, buscador, listado)
- `src/components/`: componentes de UI (`Header`, `CardSearcher`, `ShowCards`, `card`)
- `src/hooks/`: hooks de estado (`useCards`: carga y búsqueda de cartas)
- `src/services/`: llamadas a APIs externas (`cardService.ts`: fetch a Pokémon TCG y mapeo a `Card`)
- `src/types/`: tipos compartidos (`Card`, tipos crudos de la API)
- Aún no existen `src/lib/`, `src/config/` ni `src/features/`; créalos si hacen falta en vez de mezclar responsabilidades.

## Normas clave
- Capas: componente (UI) → hook (estado) → `services` (llamadas). Los componentes no llaman a fetch.
- No repetir: busca antes de crear y extrae a `components`, `hooks`, `lib` o `services` cuando algo se repita.
- Código limpio: funciones pequeñas, nombres descriptivos, una responsabilidad por fichero.
- Nada de `any`. Valida los datos que vienen de fuera (formularios, APIs, webhooks) con type guards de `src/lib/validation.ts`.
- No hay backend propio: cualquier variable `VITE_*` acaba en el bundle y es pública. No metas secretos en el frontend.
- Todo cambio de lógica lleva su test.
- Antes de dar algo por terminado: `typecheck`, `lint` y `test` en verde.
- Para features nuevas usa la skill `nueva-feature`. Para revisar, los agentes `revisor-codigo` y `revisor-seguridad`.

## Forma de trabajar
- Haz solo lo que pide la tarea. Si ves algo mejorable fuera de su alcance, menciónalo al final; no lo cambies.
- Si la tarea va a tocar más de 5 ficheros, para y propón dividirla en pasos.
- Antes de crear algo, busca si ya existe (componentes, hooks, `lib`, `services`) y reutilízalo.
- No instales paquetes ni toques la configuración (ESLint, tsconfig, package.json, `.claude/`) sin pedirlo.
- Si una comprobación falla, corrige la causa. Nunca la silencies (`any`, `@ts-ignore`, `eslint-disable`, borrar tests).
- Si has tocado más de 3 ficheros, pasa el agente `revisor-codigo` antes de terminar.
- Al terminar cada tarea del plan, con `typecheck`, `lint` y `test` en verde: commit (`tipo(Tx.y): mensaje`) y push a `dev`. Nunca a `main`.
- Termina siempre con este resumen:
  - **Hecho:** qué cambió (1-3 líneas)
  - **Ficheros:** lista con una frase por fichero
  - **Cómo probarlo:** pasos manuales
  - **Revisa con atención:** lo que tenga riesgo (datos, auth, pagos) o decisiones que tomaste
  - **Commit sugerido:** `tipo: mensaje`

Las reglas detalladas están en `.claude/rules/`.
