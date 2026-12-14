import { ApiError } from '../../services/api'
import {
  errorMessage,
  passwordLabel,
  passwordScore,
  validateNewPassword,
  validateSignIn,
  validateSignUp,
  type SignUpFields,
} from './messages'

const FILLED: SignUpFields = {
  name: 'Marko Petrović',
  email: 'marko@example.com',
  password: 'river-stone-42',
  repeatedPassword: 'river-stone-42',
  acceptedTerms: true,
}

describe('errorMessage', () => {
  it.each([
    [401, 'sign-in' as const, 'Pogrešan email ili lozinka.'],
    [400, 'sign-in' as const, 'Proveri unete podatke.'],
    [409, 'sign-up' as const, 'Nalog sa ovim email-om već postoji.'],
    [400, 'reset' as const, 'Link je nevažeći ili je istekao. Zatraži novi.'],
    [429, 'sign-in' as const, 'Previše pokušaja. Sačekaj nekoliko minuta pa probaj ponovo.'],
    [500, 'sign-in' as const, 'Server ne odgovara. Pokušaj ponovo.'],
  ])('turns %i on %s into its own message', (status, context, expected) => {
    expect(errorMessage(new ApiError(status, {}), context)).toBe(expected)
  })

  it('treats anything that is not an API answer as the server being unreachable', () => {
    expect(errorMessage(new TypeError('fetch failed'), 'sign-in')).toBe(
      'Server ne odgovara. Pokušaj ponovo.',
    )
  })
})

describe('validateSignIn', () => {
  it('accepts a filled form', () => {
    expect(validateSignIn('marko@example.com', 'river-stone-42')).toBeNull()
  })

  it.each([
    ['marko', 'river-stone-42', 'Email adresa nije ispravna.'],
    ['marko@example.com', '', 'Unesi lozinku.'],
  ])('rejects %s / %s', (email, password, expected) => {
    expect(validateSignIn(email, password)).toBe(expected)
  })
})

describe('validateSignUp', () => {
  it('accepts a filled form', () => {
    expect(validateSignUp(FILLED)).toBeNull()
  })

  it.each([
    [{ name: '  ' }, 'Unesi ime i prezime.'],
    [{ email: 'marko' }, 'Email adresa nije ispravna.'],
    [{ password: 'short', repeatedPassword: 'short' }, 'Lozinka mora imati bar 8 karaktera.'],
    [{ repeatedPassword: 'something-else' }, 'Lozinke se ne poklapaju.'],
    [{ acceptedTerms: false }, 'Potrebno je da prihvatiš uslove korišćenja.'],
  ])('rejects %o', (broken, expected) => {
    expect(validateSignUp({ ...FILLED, ...broken })).toBe(expected)
  })

  it('reports the first problem, not the last', () => {
    expect(validateSignUp({ ...FILLED, name: '', email: 'marko' })).toBe('Unesi ime i prezime.')
  })
})

describe('validateNewPassword', () => {
  it('accepts a long enough pair that matches', () => {
    expect(validateNewPassword('river-stone-42', 'river-stone-42')).toBeNull()
  })

  it('rejects a mismatch', () => {
    expect(validateNewPassword('river-stone-42', 'river-stone-43')).toBe('Lozinke se ne poklapaju.')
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
    expect(passwordLabel('')).toBe('Koristi bar 8 karaktera, velika i mala slova i broj.')
  })

  it('names the strength once there is a password', () => {
    expect(passwordLabel('Lozinka1!')).toBe('Odlična lozinka')
  })
})
