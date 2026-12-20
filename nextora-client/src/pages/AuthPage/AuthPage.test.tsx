import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../../contexts/AuthProvider'
import type { User } from '../../types/auth'
import { AuthPage } from './AuthPage'

const MARKO: User = {
  id: '4f1e',
  email: 'marko@example.com',
  name: 'Marko Petrović',
  emailVerified: false,
}

const PASSWORD = 'river-stone-42'

const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status })

const noSessionThen = (...responses: Response[]) => {
  const fetchMock = vi.spyOn(globalThis, 'fetch')
  fetchMock.mockResolvedValueOnce(json({ message: 'Unauthorized' }, 401))
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response)
  }
  return fetchMock
}

const renderPage = (entries = ['/login']) =>
  render(
    <MemoryRouter initialEntries={entries}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />
          <Route path="/applications" element={<p>applications</p>} />
          <Route path="/profile" element={<p>profile</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

const signInWith = async (email: string, password: string) => {
  await userEvent.type(screen.getByLabelText('Email'), email)
  if (password) {
    await userEvent.type(screen.getByLabelText('Password'), password)
  }
  await userEvent.click(screen.getByRole('button', { name: /Sign in/ }))
}

const fillSignUp = async ({
  repeated = 'copper-kettle-7',
  terms = true,
}: { repeated?: string; terms?: boolean } = {}) => {
  await userEvent.type(screen.getByLabelText('Full name'), MARKO.name)
  await userEvent.type(screen.getByLabelText('Email'), MARKO.email)
  await userEvent.type(screen.getByLabelText('Password'), 'copper-kettle-7')
  await userEvent.type(screen.getByLabelText('Repeat password'), repeated)
  if (terms) {
    await userEvent.click(screen.getByRole('checkbox'))
  }
}

describe('AuthPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('signs in and lands on the page the visitor was headed for', async () => {
    noSessionThen(json(MARKO, 200))
    renderPage()
    await screen.findByRole('heading', { name: 'Welcome back' })

    await signInWith(MARKO.email, PASSWORD)

    expect(await screen.findByText('applications')).toBeInTheDocument()
  })

  it('says what is wrong before asking the API', async () => {
    const fetchMock = noSessionThen()
    renderPage()
    await screen.findByRole('heading', { name: 'Welcome back' })

    await signInWith('marko', '')

    expect(await screen.findByRole('alert')).toHaveTextContent('That email address is not valid.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('turns a refused sign-in into the wording the design uses', async () => {
    noSessionThen(json({ message: 'Invalid email or password' }, 401))
    renderPage()
    await screen.findByRole('heading', { name: 'Welcome back' })

    await signInWith(MARKO.email, 'wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
  })

  it('reveals the password on request', async () => {
    noSessionThen()
    renderPage()
    await screen.findByRole('heading', { name: 'Welcome back' })
    await userEvent.type(screen.getByLabelText('Password'), PASSWORD)

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')
  })

  it('switches to registration through the segmented control', async () => {
    noSessionThen()
    renderPage()
    await screen.findByRole('heading', { name: 'Welcome back' })

    await userEvent.click(screen.getByRole('radio', { name: 'Sign up' }))

    expect(await screen.findByRole('heading', { name: 'Create an account' })).toBeInTheDocument()
  })

  it('shows the notice a sign-out or a reset left behind', async () => {
    noSessionThen()
    render(
      <MemoryRouter
        initialEntries={[
          { pathname: '/login', state: { notice: 'You are signed out. See you soon.' } },
        ]}
      >
        <AuthProvider>
          <AuthPage />
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByText('You are signed out. See you soon.')).toBeInTheDocument()
  })
  it("registers an account and lands on the profile with the design's notice", async () => {
    noSessionThen(json(MARKO, 201))
    renderPage(['/register'])
    await screen.findByRole('heading', { name: 'Create an account' })

    await fillSignUp()
    await userEvent.click(screen.getByRole('button', { name: /Create account/ }))

    expect(await screen.findByText('profile')).toBeInTheDocument()
  })

  it.each([
    [{ repeated: 'copper-kettle-8' }, 'The passwords do not match.'],
    [{ terms: false }, 'You need to accept the terms of use.'],
  ])('refuses %o before asking the API', async (broken, expected) => {
    const fetchMock = noSessionThen()
    renderPage(['/register'])
    await screen.findByRole('heading', { name: 'Create an account' })

    await fillSignUp(broken)
    await userEvent.click(screen.getByRole('button', { name: /Create account/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent(expected)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('says the address is taken when the API answers 409', async () => {
    noSessionThen(json({ message: 'Email already registered' }, 409))
    renderPage(['/register'])
    await screen.findByRole('heading', { name: 'Create an account' })

    await fillSignUp()
    await userEvent.click(screen.getByRole('button', { name: /Create account/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An account with this email already exists.',
    )
  })

  it('scores the password as it is typed', async () => {
    noSessionThen()
    renderPage(['/register'])
    await screen.findByRole('heading', { name: 'Create an account' })

    expect(
      screen.getByText('Use at least 8 characters, upper and lower case, and a number.'),
    ).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Password'), 'Lozinka1!')

    expect(await screen.findByText('Excellent password')).toBeInTheDocument()
  })
  it('asks for the address before it can send a reset link', async () => {
    const fetchMock = noSessionThen()
    renderPage()
    await screen.findByRole('heading', { name: 'Welcome back' })

    await userEvent.click(screen.getByRole('button', { name: 'Forgotten password?' }))

    expect(
      await screen.findByText('Enter your email, then click “Forgotten password?” again.'),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('says where the reset link went', async () => {
    const fetchMock = noSessionThen(new Response(null, { status: 202 }))
    renderPage()
    await screen.findByRole('heading', { name: 'Welcome back' })
    await userEvent.type(screen.getByLabelText('Email'), MARKO.email)

    await userEvent.click(screen.getByRole('button', { name: 'Forgotten password?' }))

    expect(
      await screen.findByText(`We have sent a link for a new password to ${MARKO.email}.`),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenLastCalledWith(
      'http://localhost:3000/api/auth/password/forgot',
      expect.objectContaining({ method: 'POST' }),
    )
  })
})
