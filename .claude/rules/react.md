---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "src/**/hooks/**"
---

# React

- Solo componentes funcionales, uno por fichero, nombrados igual que el fichero (`UserCard.tsx` → `UserCard`).
- Los componentes muestran la UI. El estado y la lógica van en custom hooks (`useRentals`), las llamadas en `api.ts` y los cálculos puros en `lib/` (ver `arquitectura.md`).
- Si un componente pasa de unas 150 líneas o hace varias cosas, divídelo.
- Props tipadas con `type XProps = {...}`. Evita el prop drilling de más de 2 niveles: usa composición o context.
- Datos del servidor: usa los hooks `useAsync` / `useMutation` de `src/hooks/` (skill `hooks-base`), no un `useEffect` + `useState` nuevo en cada componente. Cada llamada debe gestionar sus estados de carga, error y vacío.
- Usa `useEffect` solo para sincronizar con sistemas externos, nunca para derivar estado. El estado derivado se calcula al renderizar.
- Listas con `key` estable (id). Nunca el índice si la lista puede cambiar.
- No uses `useMemo` ni `useCallback` por defecto: solo cuando haya un problema medido o una dependencia de efecto.
- Formularios con el hook `useForm` de `src/hooks/` + un validador. Valida también en el servidor.
- Accesibilidad: HTML semántico, `label` en los inputs, `alt` en las imágenes, botones de verdad (`<button>`), navegable con teclado.
- No uses `dangerouslySetInnerHTML` salvo con contenido saneado y justificado.
- Las rutas protegidas comprueban la sesión, pero recuerda que eso es solo UX: la protección real es RLS y el servidor.
