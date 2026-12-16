import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../../context/AuthProvider'
import type { User } from '../../types/auth'
import { ResetPasswordPage } from './ResetPasswordPage'

const MARKO: User = {
  id: '4f1e',
  email: 'marko@example.com',
  name: 'Marko Petrović',
  emailVerified: false,
}

const NEW_PASSWORD = 'copper-kettle-7'

const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status })

const noSessionThen = (...responses: Response[]) => {
  const fetchMock = vi.spyOn(globalThis, 'fetch')
  fetchMock.mockResolvedValueOnce(json({ message: 'Unauthorized' }, 401))
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response)
  }
  return fetchMock
}

const renderAt = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/reset-password${search}`]}>
      <AuthProvider>
        <Routes>
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/prijave" element={<p>prijave</p>} />
          <Route path="/login" element={<p>prijava</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

const fillIn = async (repeated = NEW_PASSWORD) => {
  await userEvent.type(screen.getByLabelText('Nova lozinka'), NEW_PASSWORD)
  await userEvent.type(screen.getByLabelText('Ponovi lozinku'), repeated)
  await userEvent.click(screen.getByRole('button', { name: /Sačuvaj/ }))
}

describe('ResetPasswordPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('offers no form at all when the link carries no token', async () => {
    noSessionThen()

    renderAt('')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Link je nevažeći ili je istekao. Zatraži novi.',
    )
    expect(screen.queryByLabelText('Nova lozinka')).not.toBeInTheDocument()
  })

  it('sets the password and goes on signed in', async () => {
    // The reset answers with a session cookie, then the provider reads it.
    const fetchMock = noSessionThen(new Response(null, { status: 200 }), json(MARKO, 200))
    renderAt('?token=a-live-token')
    await screen.findByRole('heading', { name: 'Nova lozinka' })

    await fillIn()

    expect(await screen.findByText('prijave')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/auth/password/reset',
      expect.objectContaining({
        body: JSON.stringify({ token: 'a-live-token', password: NEW_PASSWORD }),
      }),
    )
  })

  it('says a spent link is spent', async () => {
    noSessionThen(json({ message: 'This link is invalid or has expired' }, 400))
    renderAt('?token=a-spent-token')
    await screen.findByRole('heading', { name: 'Nova lozinka' })

    await fillIn()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Link je nevažeći ili je istekao. Zatraži novi.',
    )
  })

  it('checks the two passwords match before asking the API', async () => {
    const fetchMock = noSessionThen()
    renderAt('?token=a-live-token')
    await screen.findByRole('heading', { name: 'Nova lozinka' })

    await fillIn('copper-kettle-8')

    expect(await screen.findByRole('alert')).toHaveTextContent('Lozinke se ne poklapaju.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
