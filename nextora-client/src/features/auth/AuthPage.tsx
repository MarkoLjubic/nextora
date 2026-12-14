import { Briefcase, CircleNotch, FileText, ListChecks, SignIn } from '@phosphor-icons/react'
import { useId, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { AuthError, AuthNotice } from './AuthNotice'
import { errorMessage, validateSignIn } from './messages'
import { PasswordField } from './PasswordField'

interface AuthLocationState {
  from?: { pathname: string }
  /** Set by sign-out and by a finished password reset. */
  notice?: string
}

export function AuthPage() {
  const { signIn, status } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as AuthLocationState | null
  const from = state?.from?.pathname ?? '/prijave'

  const emailId = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (status === 'authenticated') {
    return <Navigate to={from} replace />
  }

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
      navigate(from, { replace: true })
    } catch (failure: unknown) {
      setError(errorMessage(failure, 'sign-in'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-brand">
        <p className="auth-brand-mark">
          <Briefcase weight="regular" />
          Nextora
        </p>
        <h1>Svaka prijava sa CV-jem pisanim baš za taj oglas.</h1>
        <p className="text-muted">
          Jednom uneseš podatke o sebi. Za svaki oglas dobijaš sažetak posla, podatke o firmi,
          prilagođen CV i motivaciono pismo.
        </p>
        <ul className="auth-points">
          <li>
            <ListChecks weight="regular" />
            Sve prijave i njihov status na jednom mestu
          </li>
          <li>
            <FileText weight="regular" />
            CV na srpskom ili engleskom, spreman za PDF
          </li>
        </ul>
      </div>

      {/* noValidate: the browser's own bubble would fire first and contradict the
          wording the design asks for. type="email" stays for the keyboard. */}
      <form className="card elev-lg auth-card" noValidate onSubmit={(e) => void handleSubmit(e)}>
        <div className="seg">
          <label className="seg-opt">
            <input type="radio" name="authtab" checked readOnly />
            <span>Prijava</span>
          </label>
          <label className="seg-opt">
            <input
              type="radio"
              name="authtab"
              checked={false}
              onChange={() => navigate('/register')}
            />
            <span>Registracija</span>
          </label>
        </div>

        <div>
          <h2>Dobro došao nazad</h2>
          <p className="text-muted">Prijavi se da nastaviš sa prijavama za posao.</p>
        </div>

        {state?.notice ? <AuthNotice>{state.notice}</AuthNotice> : null}

        <div className="field">
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            className="input"
            type="email"
            value={email}
            placeholder="ime@primer.com"
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <PasswordField label="Lozinka" value={password} onChange={setPassword} />

        {error ? <AuthError>{error}</AuthError> : null}

        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          {busy ? <CircleNotch weight="regular" /> : <SignIn weight="regular" />}
          {busy ? 'Prijavljujem…' : 'Prijavi se'}
        </button>

        <p className="text-muted auth-switch">
          Nemaš nalog?{' '}
          <a
            href="/register"
            onClick={(event) => {
              event.preventDefault()
              navigate('/register')
            }}
          >
            Registruj se
          </a>
        </p>
      </form>
    </div>
  )
}
