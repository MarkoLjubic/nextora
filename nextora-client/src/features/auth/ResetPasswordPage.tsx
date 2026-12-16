import { CircleNotch, Key } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { resetPassword } from '../../services/auth'
import { AuthLayout } from './AuthLayout'
import { AuthError } from './AuthNotice'
import { errorMessage, validateNewPassword } from './messages'
import { PasswordField } from './PasswordField'
import { PasswordStrength } from './PasswordStrength'

const DEAD_LINK = 'Link je nevažeći ili je istekao. Zatraži novi.'

export function ResetPasswordPage() {
  const { refresh, status } = useAuth()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [repeatedPassword, setRepeatedPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  // The reset signs the browser in, so once the provider has picked that up
  // there is nothing left to do here.
  if (done && status === 'authenticated') {
    return <Navigate to="/prijave" replace />
  }

  if (!token) {
    return (
      <AuthLayout>
        <h2>Nova lozinka</h2>
        <AuthError>{DEAD_LINK}</AuthError>
        <Link className="btn btn-secondary btn-block" to="/login">
          Nazad na prijavu
        </Link>
      </AuthLayout>
    )
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const invalid = validateNewPassword(password, repeatedPassword)
    if (invalid) {
      setError(invalid)
      return
    }

    setError(null)
    setBusy(true)
    try {
      await resetPassword(token, password)
      // The API answered with a fresh session cookie; the provider has not
      // looked at it yet, so without this the app would still think nobody is
      // signed in until the next reload.
      await refresh()
      setDone(true)
    } catch (failure: unknown) {
      setError(errorMessage(failure, 'reset'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout>
      <div>
        <h2>Nova lozinka</h2>
        <p className="text-muted">Izaberi lozinku kojom ćeš se ubuduće prijavljivati.</p>
      </div>

      <form className="auth-form" noValidate onSubmit={(e) => void handleSubmit(e)}>
        <div className="field-group">
          <PasswordField
            label="Nova lozinka"
            value={password}
            onChange={setPassword}
            placeholder="Najmanje 8 karaktera"
            autoComplete="new-password"
          />
          <PasswordStrength password={password} />
        </div>

        <PasswordField
          label="Ponovi lozinku"
          value={repeatedPassword}
          onChange={setRepeatedPassword}
          autoComplete="new-password"
        />

        {error ? <AuthError>{error}</AuthError> : null}

        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          {busy ? <CircleNotch weight="regular" /> : <Key weight="regular" />}
          {busy ? 'Čuvam…' : 'Sačuvaj novu lozinku'}
        </button>
      </form>
    </AuthLayout>
  )
}
