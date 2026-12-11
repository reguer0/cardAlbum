---
name: hooks-base
description: Implementaciones de referencia, sin librerías, de los hooks y utilidades base del proyecto (useAsync, useMutation, useForm y validación). Úsala cuando haga falta cargar datos, enviar datos, gestionar un formulario o validar datos externos y la pieza todavía no exista en src/hooks o src/lib.
---

# Hooks base (sin dependencias)

Antes de crear nada, comprueba si ya existe en `src/hooks/` o `src/lib/`. Si existe, **úsalo tal cual** o amplíalo. No crees una segunda versión.
Si no existe, créalo con el código de abajo, adaptado al estilo del proyecto, y añade su test si hay runner de tests.

## `src/lib/errors.ts`
```ts
export function toError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value));
}
```

## `src/hooks/useAsync.ts`: cargar datos
```ts
import { useCallback, useEffect, useState } from 'react';
import { toError } from '../lib/errors';

type Result<T> = { key: string; data?: T; error?: Error };

/**
 * Ejecuta `fn` cuando cambia `key` (que debe identificar los parámetros: p. ej. `rentals:${userId}`).
 * Cancela la petición anterior si cambia la key o se desmonta el componente.
 * Mientras recarga, mantiene los datos anteriores en `data`.
 */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, key: string | null) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [version, setVersion] = useState(0);
  const fullKey = key === null ? null : `${key}#${String(version)}`;

  useEffect(() => {
    if (fullKey === null) return;
    const controller = new AbortController();
    fn(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ key: fullKey, data });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setResult({ key: fullKey, error: toError(error) });
      },
    );
    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` identifica los parámetros de `fn`
  }, [fullKey]);

  const isLoading = fullKey !== null && result?.key !== fullKey;
  const reload = useCallback(() => {
    setVersion((v) => v + 1);
  }, []);

  return {
    data: fullKey === null ? undefined : result?.data,
    error: isLoading || fullKey === null ? undefined : result?.error,
    isLoading,
    reload,
  };
}
```
Uso (en un hook de la feature, nunca directamente en el componente):
```ts
export function useRentals(userId: string | null) {
  return useAsync((signal) => fetchRentals(userId!, signal), userId ? `rentals:${userId}` : null);
}
```
(`userId!` es seguro aquí porque `fn` solo se ejecuta cuando la key no es `null`.)

## `src/hooks/useMutation.ts`: enviar datos
```ts
import { useCallback, useState } from 'react';
import { toError } from '../lib/errors';

type MutationResult<R> = { ok: true; data: R } | { ok: false; error: Error };

export function useMutation<I, R>(fn: (input: I) => Promise<R>) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | undefined>();

  const mutate = useCallback(
    async (input: I): Promise<MutationResult<R>> => {
      setIsPending(true);
      setError(undefined);
      try {
        return { ok: true, data: await fn(input) };
      } catch (e) {
        const err = toError(e);
        setError(err);
        return { ok: false, error: err };
      } finally {
        setIsPending(false);
      }
    },
    [fn],
  );

  return { mutate, isPending, error };
}
```
No lanza excepciones: devuelve `{ ok, data | error }`. Después de una mutación correcta, llama al `reload()` del `useAsync` correspondiente.

## `src/hooks/useForm.ts`: formularios
```ts
import { useCallback, useState, type FormEvent } from 'react';

export type FormErrors<T> = Partial<Record<keyof T, string>>;

type Options<T> = {
  initialValues: T;
  validate: (values: T) => FormErrors<T>;
  onSubmit: (values: T) => Promise<void>;
};

export function useForm<T extends Record<string, unknown>>({ initialValues, validate, onSubmit }: Options<T>) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const submit = async () => {
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
  };

  return { values, errors, isSubmitting, setField, handleSubmit, reset };
}
```

## `src/lib/validation.ts`: validación sin zod
```ts
export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
export const isString = (v: unknown): v is string => typeof v === 'string';
export const isNonEmptyString = (v: unknown): v is string => isString(v) && v.trim().length > 0;
export const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export const isInteger = (v: unknown): v is number => Number.isInteger(v);
export const isEmail = (v: unknown): v is string => isString(v) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isArrayOf = <T>(v: unknown, guard: (x: unknown) => x is T): v is T[] =>
  Array.isArray(v) && v.every(guard);

/** Valida datos externos y lanza un error claro si no cumplen el tipo. */
export function assertShape<T>(value: unknown, guard: (v: unknown) => v is T, what: string): T {
  if (!guard(value)) throw new Error(`Datos inválidos recibidos: ${what}`);
  return value;
}
```
Type guard de una feature (en `features/<x>/validation.ts`):
```ts
export function isRentalDto(v: unknown): v is RentalDto {
  return isRecord(v) && isString(v.id) && isNonEmptyString(v.title) && isInteger(v.priceCents);
}
```
Validador de formulario:
```ts
export function validateLoginForm(v: LoginValues): FormErrors<LoginValues> {
  return {
    email: isEmail(v.email) ? undefined : 'Email no válido',
    password: v.password.length >= 8 ? undefined : 'Mínimo 8 caracteres',
  };
}
```
Nota: las filas de Supabase ya llegan tipadas por los tipos generados. Valida sobre todo los formularios, las respuestas de la API Java, los webhooks y los datos de `localStorage` o de la URL.

## `src/config/env.ts`: variables de entorno
```ts
function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Falta la variable de entorno ${name}`);
  return value;
}

export const env = {
  supabaseUrl: required('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL as string | undefined),
  supabaseAnonKey: required('VITE_SUPABASE_ANON_KEY', import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined),
} as const;
```
