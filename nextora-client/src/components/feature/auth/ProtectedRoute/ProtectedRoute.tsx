import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../../../contexts/AuthProvider'
import styles from './ProtectedRoute.module.css'

export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  // Deciding before the session check has answered would send everyone who
  // reloads a protected page to /login, cookie or no cookie.
  if (status === 'checking') {
    return <div className={styles.pending} />
  }

  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
