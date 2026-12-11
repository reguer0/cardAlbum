---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
  - "src/test/**"
---

# Tests

- Los tests van junto al código (`useRentals.test.ts` al lado de `useRentals.ts`).
- Prueba el comportamiento, no la implementación: si el proyecto usa Testing Library, con queries por rol o texto (`getByRole`), no por clases. Si no hay runner de tests, prioriza tests de las funciones puras de `lib/` y de los validadores.
- Un test comprueba una cosa. Nombre descriptivo: `it('muestra error si el pago falla')`.
- Estructura Arrange / Act / Assert.
- Mockea solo las fronteras: el cliente de Supabase, `fetch`, Stripe. Nunca la lógica que estás probando.
- En cada feature cubre el caso feliz, los errores y los casos límite (vacío, sin permisos, sesión caducada).
- Las funciones puras de `lib/` deben tener tests unitarios.
- No uses `skip` ni `only` en código commiteado. No borres un test que falla para "arreglarlo".
