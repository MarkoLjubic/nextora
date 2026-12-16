import { CircleNotch, SignIn } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { AuthError } from './AuthNotice'
import { errorMessage, validateSignIn } from './messages'
import { PasswordField } from './PasswordField'
import { TextField } from './TextField'

/** Navigation is AuthPage's: the session turning live is what moves the page. */
export function SignInForm() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const invalid = validateSignIn(email, password)
    if (invalid) {
      setError(invalid)
      return
    }

    setError(null)
    setBusy(true)
    try {
      await signIn(email.trim(), password)
    } catch (failure: unknown) {
      setError(errorMessage(failure, 'sign-in'))
    } finally {
      setBusy(false)
    }
  }

  return (
    // noValidate: the browser's own bubble would fire first and contradict the
    // wording the design asks for. type="email" stays for the keyboard.
    <form className="auth-form" noValidate onSubmit={(e) => void handleSubmit(e)}>
      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="ime@primer.com"
        autoComplete="email"
      />

      <PasswordField label="Lozinka" value={password} onChange={setPassword} />

      {error ? <AuthError>{error}</AuthError> : null}

      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
        {busy ? <CircleNotch weight="regular" /> : <SignIn weight="regular" />}
        {busy ? 'Prijavljujem…' : 'Prijavi se'}
      </button>
    </form>
  )
}
