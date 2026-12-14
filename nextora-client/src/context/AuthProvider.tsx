import { useCallback, useEffect, useState, type ReactNode } from 'react'
import * as authApi from '../services/auth'
import type { SignUpInput } from '../services/auth'
import type { User } from '../types/auth'
import { AuthContext, type AuthStatus } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('checking')

  useEffect(() => {
    let cancelled = false

    const restore = async () => {
      try {
        const me = await authApi.getMe()
        if (!cancelled) {
          setUser(me)
          setStatus('authenticated')
        }
      } catch {
        // A 401 is the ordinary answer for a visitor with no session, and a
        // server that cannot be reached is better met with the sign-in screen
        // than with a page that never finishes loading.
        if (!cancelled) {
          setUser(null)
          setStatus('anonymous')
        }
      }
    }

    void restore()

    return () => {
      cancelled = true
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    setUser(await authApi.signIn(email, password))
    setStatus('authenticated')
  }, [])

  const signUp = useCallback(async (input: SignUpInput) => {
    setUser(await authApi.signUp(input))
    setStatus('authenticated')
  }, [])

  const signOut = useCallback(async () => {
    await authApi.signOut()
    setUser(null)
    setStatus('anonymous')
  }, [])

  return (
    <AuthContext.Provider value={{ user, status, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
