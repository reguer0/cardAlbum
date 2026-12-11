import { useLoginForm } from '../hooks/useLoginForm'

export function LoginForm() {
  const { values, errors, isSubmitting, setField, handleSubmit, mode, feedback, toggleMode } = useLoginForm()
  const isSignIn = mode === 'signIn'

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="login-title">
      <h2 id="login-title">{isSignIn ? 'Inicia sesión' : 'Crea tu cuenta'}</h2>

      <label htmlFor="login-email">Email</label>
      <input
        id="login-email"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={(e) => setField('email', e.target.value)}
        aria-invalid={Boolean(errors.email)}
        aria-describedby={errors.email ? 'login-email-error' : undefined}
      />
      {errors.email && <p id="login-email-error">{errors.email}</p>}

      <label htmlFor="login-password">Contraseña</label>
      <input
        id="login-password"
        type="password"
        autoComplete={isSignIn ? 'current-password' : 'new-password'}
        value={values.password}
        onChange={(e) => setField('password', e.target.value)}
        aria-invalid={Boolean(errors.password)}
        aria-describedby={errors.password ? 'login-password-error' : undefined}
      />
      {errors.password && <p id="login-password-error">{errors.password}</p>}

      {feedback && <p role={feedback.kind === 'error' ? 'alert' : 'status'}>{feedback.message}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSignIn ? 'Entrar' : 'Crear cuenta'}
      </button>
      <button type="button" onClick={toggleMode}>
        {isSignIn ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
      </button>
    </form>
  )
}
