---
name: componente-react
description: Crea un componente React + TypeScript limpio, accesible y con test siguiendo las convenciones del proyecto. Úsala cuando el usuario pida un componente, pantalla o formulario nuevo.
---

# Componente React

1. Decide dónde va el componente:
   - Si es de una feature, en `src/features/<feature>/components/`.
   - Si es genérico y reutilizable, en `src/components/ui/`.
   - Antes de crearlo, busca si ya existe uno parecido.

2. Plantilla base:
   ```tsx
   type RentalCardProps = {
     rental: Rental;
     onSelect?: (id: Rental['id']) => void;
   };

   export function RentalCard({ rental, onSelect }: RentalCardProps) {
     // sin lógica de datos aquí: viene por props o de un hook
     return (/* JSX semántico y accesible */);
   }
   ```
   - Usa export con nombre (no default), salvo que el router lo exija.
   - La lógica de datos o de negocio va en un hook `useX` en `hooks/`.

3. Estados: gestiona carga, error, vacío y éxito de forma explícita, con una unión discriminada si son varios.

4. Formularios: usa el hook `useForm` de `src/hooks/` (créalo con la skill `hooks-base` si no existe) y un validador en `validation.ts`; muestra los errores junto al campo y deshabilita el botón mientras se envía.

5. Accesibilidad: `label` asociado a cada input, `button` para las acciones, foco visible, `alt` en las imágenes y `aria-live` para mensajes dinámicos.

6. Estilos: [rellenar con el sistema del proyecto: Tailwind / CSS Modules / ...]. Nada de estilos inline salvo valores dinámicos.

7. Test al lado del componente (`RentalCard.test.tsx`): que se renderice con datos, los estados de error y vacío, y la interacción principal.
