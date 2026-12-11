import { useCallback, useState, type FormEvent } from 'react'

export type FormErrors<T> = Partial<Record<keyof T, string>>

type Options<T> = {
  initialValues: T
  validate: (values: T) => FormErrors<T>
  onSubmit: (values: T) => Promise<void>
}

export function useForm<T extends Record<string, unknown>>({ initialValues, validate, onSubmit }: Options<T>) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<FormErrors<T>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const setField = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }, [])

  const submit = async () => {
    const found = validate(values)
    setErrors(found)
    if (Object.values(found).some(Boolean)) return
    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submit()
  }

  const reset = () => {
    setValues(initialValues)
    setErrors({})
  }

  return { values, errors, isSubmitting, setField, handleSubmit, reset }
}
