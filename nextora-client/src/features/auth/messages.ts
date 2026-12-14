import { ApiError } from '../../services/api'

/** Everything in here is copy the user reads, so it is Serbian, from the design. */

export type ErrorContext = 'sign-in' | 'sign-up' | 'reset'

const BY_STATUS: Record<ErrorContext, Partial<Record<number, string>>> = {
  'sign-in': {
    400: 'Proveri unete podatke.',
    401: 'Pogrešan email ili lozinka.',
  },
  'sign-up': {
    400: 'Proveri unete podatke.',
    409: 'Nalog sa ovim email-om već postoji.',
  },
  reset: {
    400: 'Link je nevažeći ili je istekao. Zatraži novi.',
  },
}

const TOO_MANY = 'Previše pokušaja. Sačekaj nekoliko minuta pa probaj ponovo.'
const UNREACHABLE = 'Server ne odgovara. Pokušaj ponovo.'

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
    return 'Email adresa nije ispravna.'
  }
  if (!password) {
    return 'Unesi lozinku.'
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
    return 'Unesi ime i prezime.'
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'Email adresa nije ispravna.'
  }
  const weak = validateNewPassword(password, repeatedPassword)
  if (weak) {
    return weak
  }
  if (!acceptedTerms) {
    return 'Potrebno je da prihvatiš uslove korišćenja.'
  }
  return null
}

export function validateNewPassword(password: string, repeatedPassword: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Lozinka mora imati bar ${MIN_PASSWORD_LENGTH} karaktera.`
  }
  if (password !== repeatedPassword) {
    return 'Lozinke se ne poklapaju.'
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
  'Slaba lozinka',
  'Slaba lozinka',
  'Srednja lozinka',
  'Jaka lozinka',
  'Odlična lozinka',
]

export function passwordLabel(password: string): string {
  if (!password) {
    return 'Koristi bar 8 karaktera, velika i mala slova i broj.'
  }

  return LABELS[passwordScore(password)]
}
