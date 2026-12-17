import type { User } from '../types/auth'
import { apiFetch } from './api'

export interface SignUpInput {
  name: string
  email: string
  password: string
}

export const signUp = (body: SignUpInput) =>
  apiFetch<User>('/auth/sign-up', { method: 'POST', body })

export const signIn = (email: string, password: string) =>
  apiFetch<User>('/auth/sign-in', { method: 'POST', body: { email, password } })

export const signOut = () => apiFetch<void>('/auth/sign-out', { method: 'POST' })

/** Throws ApiError(401) when no session is live, which is not a failure. */
export const getMe = () => apiFetch<User>('/auth/me')

export const requestPasswordReset = (email: string) =>
  apiFetch<void>('/auth/password/forgot', { method: 'POST', body: { email } })

export const resetPassword = (token: string, password: string) =>
  apiFetch<void>('/auth/password/reset', {
    method: 'POST',
    body: { token, password },
  })
