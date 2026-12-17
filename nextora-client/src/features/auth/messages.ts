import { ApiError } from '../../services/api'

/** Everything in here is copy the user reads, so it is Serbian, from the design. */

export type ErrorContext = 'sign-in' | 'sign-up' | 'reset'

const BY_STATUS: Record<ErrorContext, Partial<Record<number, string>>> = {
  'sign-in': {
    400: 'Check what you have entered.',
    401: 'Wrong email or password.',
  },
  'sign-up': {
    400: 'Check what you have entered.',
    409: 'An account with this email already exists.',
  },
  reset: {
    400: 'This link is invalid or has expired. Ask for a new one.',
  },
}

const TOO_MANY = 'Too many attempts. Wait a few minutes and try again.'
const UNREACHABLE = 'The server is not responding. Try again.'

/**
 * The same status does not mean the same thing everywhere: a 400 on sign-in is
 * a typo in the form, a 400 on the reset screen is a link that has expired.
 */
export function errorMessage(error: unknown, context: ErrorContext): string {
  if (!(error instanceof ApiError)) {
    return UNREACHABLE
  }

  if (error.status === 429) {
    return TOO_MANY
  }

  return BY_STATUS[context][error.status] ?? UNREACHABLE
}

/** The rules the design states on the form, so the user hears them before the network does. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

export interface SignUpFields {
  name: string
  email: string
  password: string
  repeatedPassword: string
  acceptedTerms: boolean
}

export function validateSignIn(email: string, password: string): string | null {
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'That email address is not valid.'
  }
  if (!password) {
    return 'Enter your password.'
  }
  return null
}

export function validateSignUp({
  name,
  email,
  password,
  repeatedPassword,
  acceptedTerms,
}: SignUpFields): string | null {
  if (!name.trim()) {
    return 'Enter your full name.'
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'That email address is not valid.'
  }
  const weak = validateNewPassword(password, repeatedPassword)
  if (weak) {
    return weak
  }
  if (!acceptedTerms) {
    return 'You need to accept the terms of use.'
  }
  return null
}

export function validateNewPassword(password: string, repeatedPassword: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `The password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (password !== repeatedPassword) {
    return 'The passwords do not match.'
  }
  return null
}

export type PasswordScore = 0 | 1 | 2 | 3 | 4

/** The four bars under the password field, scored as the design scores them. */
export function passwordScore(password: string): PasswordScore {
  if (!password) {
    return 0
  }

  const met = [
    password.length >= MIN_PASSWORD_LENGTH,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password) || password.length >= 12,
  ].filter(Boolean).length

  return met as PasswordScore
}

const LABELS = [
  'Weak password',
  'Weak password',
  'Medium password',
  'Strong password',
  'Excellent password',
]

export function passwordLabel(password: string): string {
  if (!password) {
    return 'Use at least 8 characters, upper and lower case, and a number.'
  }

  return LABELS[passwordScore(password)]
}
