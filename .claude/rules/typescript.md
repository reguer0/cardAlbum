---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript

- `strict: true` siempre. Nada de `any`: usa `unknown` y estrecha el tipo (type guards).
- Nada de `as` para callar errores. Si hace falta un cast, explica por qué en un comentario.
- No uses `!` (non-null assertion) salvo que sea imposible que sea null y lo justifiques.
- Usa `type` para props y datos, e `interface` solo si necesitas extender.
- Tipa explícitamente lo que devuelven las funciones exportadas.
- Usa los tipos generados de Supabase (`Database['public']['Tables'][...]`). No dupliques a mano tipos de tablas.
- Valida en las fronteras (formularios, respuestas de API, webhooks) con type guards (`isRental(value): value is Rental`) y los helpers de `src/lib/validation.ts`. Si el proyecto ya usa zod, úsalo, pero no lo instales.
- Usa uniones discriminadas para estados (`{ status: 'loading' } | { status: 'error'; error: string } | ...`) en vez de varios booleanos.
- Funciones puras y pequeñas. Si una función pasa de unas 40 líneas o tiene más de 3 niveles de anidación, divídela.
- Usa early return en vez de if/else anidados.
- Nombres: `camelCase` para variables y funciones, `PascalCase` para tipos y componentes, `UPPER_SNAKE` para constantes globales. Los booleanos empiezan por `is`, `has` o `can`.
- No dejes `console.log` en el código: usa el logger del proyecto o quítalos.
- Gestiona los errores de forma explícita: nunca un `catch {}` vacío.
