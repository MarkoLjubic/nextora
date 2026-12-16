import { Briefcase, FileText, ListChecks } from '@phosphor-icons/react'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { AuthNotice } from './AuthNotice'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'

interface AuthLocationState {
  from?: { pathname: string }
  /** Set by sign-out and by a finished password reset. */
  notice?: string
}

const COPY = {
  'sign-in': {
    title: 'Dobro došao nazad',
    subtitle: 'Prijavi se da nastaviš sa prijavama za posao.',
    switchText: 'Nemaš nalog? ',
    switchLink: 'Registruj se',
    switchTo: '/register',
  },
  'sign-up': {
    title: 'Napravi nalog',
    subtitle: 'Besplatno je. Podatke za CV unosiš posle registracije.',
    switchText: 'Već imaš nalog? ',
    switchLink: 'Prijavi se',
    switchTo: '/login',
  },
} as const

export function AuthPage() {
  const { status } = useAuth()
  // Which redirect to take once the session turns live: a visitor who was
  // already signed in goes where they were headed, someone who just created an
  // account goes to fill the profile in, as the design has it.
  const [registered, setRegistered] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as AuthLocationState | null

  const mode = location.pathname === '/register' ? 'sign-up' : 'sign-in'
  const copy = COPY[mode]
  const from = state?.from?.pathname ?? '/prijave'

  if (status === 'authenticated') {
    return registered ? (
      <Navigate
        to="/profil"
        replace
        state={{
          notice: 'Nalog je napravljen. Popuni profil da bi generisao prvi CV.',
        }}
      />
    ) : (
      <Navigate to={from} replace />
    )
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

      <div className="card elev-lg auth-card">
        <div className="seg">
          <label className="seg-opt">
            <input
              type="radio"
              name="authtab"
              checked={mode === 'sign-in'}
              onChange={() => navigate('/login')}
            />
            <span>Prijava</span>
          </label>
          <label className="seg-opt">
            <input
              type="radio"
              name="authtab"
              checked={mode === 'sign-up'}
              onChange={() => navigate('/register')}
            />
            <span>Registracija</span>
          </label>
        </div>

        <div>
          <h2>{copy.title}</h2>
          <p className="text-muted">{copy.subtitle}</p>
        </div>

        {state?.notice ? <AuthNotice>{state.notice}</AuthNotice> : null}

        {mode === 'sign-in' ? (
          <SignInForm />
        ) : (
          <SignUpForm onRegistered={() => setRegistered(true)} />
        )}

        <p className="text-muted auth-switch">
          {copy.switchText}
          <a
            href={copy.switchTo}
            onClick={(event) => {
              event.preventDefault()
              navigate(copy.switchTo)
            }}
          >
            {copy.switchLink}
          </a>
        </p>
      </div>
    </div>
  )
}
