import { createContext } from 'react'
import type { SignUpInput } from '../../services/auth'
import type { User } from '../../types/auth'

/**
 * `checking` is the state that matters: the session lives in an HttpOnly
 * cookie, so on every load the server has to be asked who is signed in, and
 * until it answers nothing can be decided about a protected route.
 */
export type AuthStatus = 'checking' | 'authenticated' | 'anonymous'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  signIn(email: string, password: string): Promise<void>
  signUp(input: SignUpInput): Promise<void>
  signOut(): Promise<void>
  /** Asks the server again who is signed in, after a reset issued a new cookie. */
  refresh(): Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
