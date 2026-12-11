import { useState } from 'react'
import { useForm } from '../../../hooks/useForm'
import { toUserMessage } from '../../../lib/errors'
import { signIn, signUp } from '../../../services/authService'
import { validateCredentials, type Credentials } from '../validation'

export type LoginMode = 'signIn' | 'signUp'
export type LoginFeedback = { kind: 'error' | 'info'; message: string }

const CONFIRM_EMAIL_MESSAGE =
  'Te hemos enviado un email para confirmar la cuenta. Ábrelo y después inicia sesión aquí.'

export function useLoginForm() {
  const [mode, setMode] = useState<LoginMode>('signIn')
  const [feedback, setFeedback] = useState<LoginFeedback | null>(null)

  const submitCredentials = async ({ email, password }: Credentials) => {
    setFeedback(null)
    try {
      if (mode === 'signIn') {
        await signIn(email, password)
        return
      }
      const { needsEmailConfirmation } = await signUp(email, password)
      if (needsEmailConfirmation) setFeedback({ kind: 'info', message: CONFIRM_EMAIL_MESSAGE })
      form.setField('password', '')
    } catch (error) {
      setFeedback({ kind: 'error', message: toUserMessage(error, 'No se ha podido completar el acceso. Inténtalo de nuevo.') })
      form.setField('password', '')
    }
  }

  const form = useForm<Credentials>({
    initialValues: { email: '', password: '' },
    validate: validateCredentials,
    onSubmit: submitCredentials,
  })

  const toggleMode = () => {
    setMode((current) => (current === 'signIn' ? 'signUp' : 'signIn'))
    setFeedback(null)
  }

  return { ...form, mode, feedback, toggleMode }
}
