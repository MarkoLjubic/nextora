import { CircleNotch, UserPlus } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { ErrorNotice } from '../../../../components/ui/ErrorNotice'
import { PasswordField } from '../../../../components/ui/PasswordField'
import { PasswordStrength } from '../../../../components/ui/PasswordStrength'
import { TextField } from '../../../../components/ui/TextField'
import { useAuth } from '../../../../contexts/AuthProvider'
import { errorMessage, validateSignUp } from '../../../../helpers/authMessages'
import styles from './SignUpForm.module.css'

export function SignUpForm({ onRegistered }: { onRegistered: () => void }) {
  const { signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatedPassword, setRepeatedPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const invalid = validateSignUp({
      name,
      email,
      password,
      repeatedPassword,
      acceptedTerms,
    })
    if (invalid) {
      setError(invalid)
      return
    }

    setError(null)
    setBusy(true)
    try {
      await signUp({ name: name.trim(), email: email.trim(), password })
      onRegistered()
    } catch (failure: unknown) {
      setError(errorMessage(failure, 'sign-up'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={(e) => void handleSubmit(e)}>
      <TextField
        label="Full name"
        value={name}
        onChange={setName}
        placeholder="Jon Doe"
        autoComplete="name"
      />

      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="you@example.com"
        autoComplete="email"
      />

      <div className={styles.fieldGroup}>
        <PasswordField
          label="Password"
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

      <label className={styles.terms}>
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(event) => setAcceptedTerms(event.target.checked)}
        />
        I accept the terms of use and the privacy policy
      </label>

      {error ? <ErrorNotice>{error}</ErrorNotice> : null}

      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
        {busy ? <CircleNotch weight="regular" /> : <UserPlus weight="regular" />}
        {busy ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  )
}
