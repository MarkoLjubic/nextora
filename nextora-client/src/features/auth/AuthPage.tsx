import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { AuthLayout } from './AuthLayout'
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
    <AuthLayout>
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
    </AuthLayout>
  )
}
