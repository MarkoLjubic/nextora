import { useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthProvider'
import { LogoutDialog } from './LogoutDialog'

export function Layout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)

  const handleSignOut = async () => {
    setBusy(true)
    try {
      await signOut()
      navigate('/login', {
        replace: true,
        state: { notice: 'You are signed out. See you soon.' },
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="header">
        <nav>
          <Link to="/applications">Applications</Link>
          <Link to="/profile">Profile</Link>
        </nav>
        <div>
          <span>{user?.email}</span>{' '}
          <button className="btn btn-ghost" onClick={() => setAsking(true)}>
            Sign out
          </button>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>

      {asking ? (
        <LogoutDialog
          busy={busy}
          onCancel={() => setAsking(false)}
          onConfirm={() => void handleSignOut()}
        />
      ) : null}
    </>
  )
}
