import { useCallback, useEffect, useState, type ReactNode } from 'react'
import * as authApi from '../../services/auth'
import type { SignUpInput } from '../../services/auth'
import type { User } from '../../types/auth'
import { AuthContext, type AuthStatus } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('checking')

  const refresh = useCallback(async () => {
    try {
      setUser(await authApi.getMe())
      setStatus('authenticated')
    } catch {
      // A 401 is the ordinary answer for a visitor with no session, and a
      // server that cannot be reached is better met with the sign-in screen
      // than with a page that never finishes loading.
      setUser(null)
      setStatus('anonymous')
    }
  }, [])

  useEffect(() => {
    // The rule guards against synchronous setState cascading renders; here the
    // write happens after a round trip to the API, which is what an effect is
    // for: there is no session to show until the server has answered.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh()
  }, [refresh])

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
    <AuthContext.Provider value={{ user, status, signIn, signUp, signOut, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}
