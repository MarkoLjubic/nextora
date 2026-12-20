import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/feature/auth/AuthLayout'
import { Notice } from '../../components/ui/Notice'
import { useAuth } from '../../contexts/AuthProvider'
import { SignInForm } from './components/SignInForm'
import { SignUpForm } from './components/SignUpForm'
import styles from './AuthPage.module.css'

interface AuthLocationState {
  from?: { pathname: string }
  /** Set by sign-out and by a finished password reset. */
  notice?: string
}

const COPY = {
  'sign-in': {
    title: 'Welcome back',
    subtitle: 'Sign in to carry on with your job applications.',
    switchText: 'No account yet? ',
    switchLink: 'Sign up',
    switchTo: '/register',
  },
  'sign-up': {
    title: 'Create an account',
    subtitle: 'It is free. You fill in your CV details after signing up.',
    switchText: 'Already have an account? ',
    switchLink: 'Sign in',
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
  const from = state?.from?.pathname ?? '/applications'

  if (status === 'authenticated') {
    return registered ? (
      <Navigate
        to="/profile"
        replace
        state={{
          notice: 'Your account is ready. Fill in your profile to generate your first CV.',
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
          <span>Sign in</span>
        </label>
        <label className="seg-opt">
          <input
            type="radio"
            name="authtab"
            checked={mode === 'sign-up'}
            onChange={() => navigate('/register')}
          />
          <span>Sign up</span>
        </label>
      </div>

      <div>
        <h2>{copy.title}</h2>
        <p className="text-muted">{copy.subtitle}</p>
      </div>

      {state?.notice ? <Notice>{state.notice}</Notice> : null}

      {mode === 'sign-in' ? (
        <SignInForm />
      ) : (
        <SignUpForm onRegistered={() => setRegistered(true)} />
      )}

      <p className={`text-muted ${styles.switch}`}>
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
