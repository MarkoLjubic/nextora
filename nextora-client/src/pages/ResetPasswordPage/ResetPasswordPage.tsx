import { CircleNotch, Key } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../../components/feature/auth/AuthLayout'
import { ErrorNotice } from '../../components/ui/ErrorNotice'
import { PasswordField } from '../../components/ui/PasswordField'
import { PasswordStrength } from '../../components/ui/PasswordStrength'
import { useAuth } from '../../contexts/AuthProvider'
import { errorMessage, validateNewPassword } from '../../helpers/authMessages'
import { resetPassword } from '../../services/auth'
import styles from './ResetPasswordPage.module.css'

const DEAD_LINK = 'This link is invalid or has expired. Ask for a new one.'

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
    return <Navigate to="/applications" replace />
  }

  if (!token) {
    return (
      <AuthLayout>
        <h2>New password</h2>
        <ErrorNotice>{DEAD_LINK}</ErrorNotice>
        <Link className="btn btn-secondary btn-block" to="/login">
          Back to sign in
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
        <h2>New password</h2>
        <p className="text-muted">Choose the password you will sign in with from now on.</p>
      </div>

      <form className={styles.form} noValidate onSubmit={(e) => void handleSubmit(e)}>
        <div className={styles.fieldGroup}>
          <PasswordField
            label="New password"
            value={password}
            onChange={setPassword}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
          <PasswordStrength password={password} />
        </div>

        <PasswordField
          label="Repeat password"
          value={repeatedPassword}
          onChange={setRepeatedPassword}
          autoComplete="new-password"
        />

        {error ? <ErrorNotice>{error}</ErrorNotice> : null}

        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          {busy ? <CircleNotch weight="regular" /> : <Key weight="regular" />}
          {busy ? 'Saving…' : 'Save new password'}
        </button>
      </form>
    </AuthLayout>
  )
}
