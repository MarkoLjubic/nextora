import { ApiError } from '../services/api'
import {
  errorMessage,
  passwordLabel,
  passwordScore,
  validateNewPassword,
  validateSignIn,
  validateSignUp,
  type SignUpFields,
} from './authMessages'

const FILLED: SignUpFields = {
  name: 'Marko Petrović',
  email: 'marko@example.com',
  password: 'river-stone-42',
  repeatedPassword: 'river-stone-42',
  acceptedTerms: true,
}

describe('errorMessage', () => {
  it.each([
    [401, 'sign-in' as const, 'Wrong email or password.'],
    [400, 'sign-in' as const, 'Check what you have entered.'],
    [409, 'sign-up' as const, 'An account with this email already exists.'],
    [400, 'reset' as const, 'This link is invalid or has expired. Ask for a new one.'],
    [429, 'sign-in' as const, 'Too many attempts. Wait a few minutes and try again.'],
    [500, 'sign-in' as const, 'The server is not responding. Try again.'],
  ])('turns %i on %s into its own message', (status, context, expected) => {
    expect(errorMessage(new ApiError(status, {}), context)).toBe(expected)
  })

  it('treats anything that is not an API answer as the server being unreachable', () => {
    expect(errorMessage(new TypeError('fetch failed'), 'sign-in')).toBe(
      'The server is not responding. Try again.',
    )
  })
})

describe('validateSignIn', () => {
  it('accepts a filled form', () => {
    expect(validateSignIn('marko@example.com', 'river-stone-42')).toBeNull()
  })

  it.each([
    ['marko', 'river-stone-42', 'That email address is not valid.'],
    ['marko@example.com', '', 'Enter your password.'],
  ])('rejects %s / %s', (email, password, expected) => {
    expect(validateSignIn(email, password)).toBe(expected)
  })
})

describe('validateSignUp', () => {
  it('accepts a filled form', () => {
    expect(validateSignUp(FILLED)).toBeNull()
  })

  it.each([
    [{ name: '  ' }, 'Enter your full name.'],
    [{ email: 'marko' }, 'That email address is not valid.'],
    [
      { password: 'short', repeatedPassword: 'short' },
      'The password must be at least 8 characters.',
    ],
    [{ repeatedPassword: 'something-else' }, 'The passwords do not match.'],
    [{ acceptedTerms: false }, 'You need to accept the terms of use.'],
  ])('rejects %o', (broken, expected) => {
    expect(validateSignUp({ ...FILLED, ...broken })).toBe(expected)
  })

  it('reports the first problem, not the last', () => {
    expect(validateSignUp({ ...FILLED, name: '', email: 'marko' })).toBe('Enter your full name.')
  })
})

describe('validateNewPassword', () => {
  it('accepts a long enough pair that matches', () => {
    expect(validateNewPassword('river-stone-42', 'river-stone-42')).toBeNull()
  })

  it('rejects a mismatch', () => {
    expect(validateNewPassword('river-stone-42', 'river-stone-43')).toBe(
      'The passwords do not match.',
    )
  })
})

describe('passwordScore', () => {
  it.each([
    ['', 0],
    ['short', 0],
    ['lozinkaa', 1],
    ['Lozinkaa', 2],
    ['Lozinka1', 3],
    ['Lozinka1!', 4],
    ['lozinka-od-dvanaest', 2],
  ])('scores %s as %i', (password, expected) => {
    expect(passwordScore(password)).toBe(expected)
  })

  it('says what is missing before anything is typed', () => {
    expect(passwordLabel('')).toBe('Use at least 8 characters, upper and lower case, and a number.')
  })

  it('names the strength once there is a password', () => {
    expect(passwordLabel('Lozinka1!')).toBe('Excellent password')
  })
})
