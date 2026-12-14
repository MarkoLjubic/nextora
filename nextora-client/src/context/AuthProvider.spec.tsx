import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAuth } from '../hooks/useAuth'
import type { User } from '../types/auth'
import { AuthProvider } from './AuthProvider'

const MARKO: User = {
  id: '4f1e',
  email: 'marko@example.com',
  name: 'Marko Petrović',
  emailVerified: false,
}

const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status })

const answers = (...responses: Response[]) => {
  const fetchMock = vi.spyOn(globalThis, 'fetch')
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response)
  }
  return fetchMock
}

function Probe() {
  const { user, status, signIn, signOut } = useAuth()

  return (
    <>
      <p>status: {status}</p>
      <p>user: {user?.email ?? 'nobody'}</p>
      <button onClick={() => void signIn(MARKO.email, 'river-stone-42')}>sign in</button>
      <button onClick={() => void signOut()}>sign out</button>
    </>
  )
}

const renderProbe = () =>
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  )

describe('AuthProvider', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('restores the session the cookie belongs to', async () => {
    answers(json(MARKO, 200))

    renderProbe()

    expect(await screen.findByText('status: authenticated')).toBeInTheDocument()
    expect(screen.getByText(`user: ${MARKO.email}`)).toBeInTheDocument()
  })

  it('treats a 401 as nobody being signed in, not as a failure', async () => {
    answers(json({ message: 'Unauthorized' }, 401))

    renderProbe()

    expect(await screen.findByText('status: anonymous')).toBeInTheDocument()
    expect(screen.getByText('user: nobody')).toBeInTheDocument()
  })

  it('falls back to the sign-in screen when the API cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('fetch failed'))

    renderProbe()

    expect(await screen.findByText('status: anonymous')).toBeInTheDocument()
  })

  it('holds the user a sign-in returns', async () => {
    answers(json({ message: 'Unauthorized' }, 401), json(MARKO, 200))
    renderProbe()
    await screen.findByText('status: anonymous')

    await userEvent.click(screen.getByRole('button', { name: 'sign in' }))

    expect(await screen.findByText('status: authenticated')).toBeInTheDocument()
    expect(screen.getByText(`user: ${MARKO.email}`)).toBeInTheDocument()
  })

  it('drops the user on sign-out', async () => {
    answers(json(MARKO, 200), new Response(null, { status: 204 }))
    renderProbe()
    await screen.findByText('status: authenticated')

    await userEvent.click(screen.getByRole('button', { name: 'sign out' }))

    expect(await screen.findByText('status: anonymous')).toBeInTheDocument()
    expect(screen.getByText('user: nobody')).toBeInTheDocument()
  })
})
