import { CircleNotch, SignIn } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { ErrorNotice } from '../../../../components/ui/ErrorNotice'
import { Notice } from '../../../../components/ui/Notice'
import { PasswordField } from '../../../../components/ui/PasswordField'
import { TextField } from '../../../../components/ui/TextField'
import { useAuth } from '../../../../contexts/AuthProvider'
import { errorMessage, validateSignIn } from '../../../../helpers/authMessages'
import { requestPasswordReset } from '../../../../services/auth'
import styles from './SignInForm.module.css'

/** Navigation is AuthPage's: the session turning live is what moves the page. */
export function SignInForm() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const invalid = validateSignIn(email, password)
    if (invalid) {
      setError(invalid)
      return
    }

    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      await signIn(email.trim(), password)
    } catch (failure: unknown) {
      setError(errorMessage(failure, 'sign-in'))
    } finally {
      setBusy(false)
    }
  }

  /**
   * The API answers 202 whether or not the address has an account, so the
   * screen says the same either way: anything else would reveal who is
   * registered. Nothing is awaited for the same reason.
   */
  const handleForgotten = () => {
    setError(null)

    if (!email.trim()) {
      setNotice('Enter your email, then click “Forgotten password?” again.')
      return
    }

    void requestPasswordReset(email.trim()).catch(() => {})
    setNotice(`We have sent a link for a new password to ${email.trim()}.`)
  }

  return (
    // noValidate: the browser's own bubble would fire first and contradict the
    // wording the design asks for. type="email" stays for the keyboard.
    <form className={styles.form} noValidate onSubmit={(e) => void handleSubmit(e)}>
      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="you@example.com"
        autoComplete="email"
      />

      <PasswordField
        label="Password"
        value={password}
        onChange={setPassword}
        action={
          <button type="button" className={styles.link} onClick={handleForgotten}>
            Forgotten password?
          </button>
        }
      />

      {notice ? <Notice>{notice}</Notice> : null}

      {error ? <ErrorNotice>{error}</ErrorNotice> : null}

      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
        {busy ? <CircleNotch weight="regular" /> : <SignIn weight="regular" />}
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
