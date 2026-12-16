import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../context/AuthProvider'
import { AuthPage } from '../features/auth/AuthPage'
import type { User } from '../types/auth'
import { Layout } from './Layout'

const MARKO: User = {
  id: '4f1e',
  email: 'marko@example.com',
  name: 'Marko Petrović',
  emailVerified: false,
}

const signedInThen = (...responses: Response[]) => {
  const fetchMock = vi.spyOn(globalThis, 'fetch')
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(MARKO), { status: 200 }))
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response)
  }
  return fetchMock
}

const renderLayout = () =>
  render(
    <MemoryRouter initialEntries={['/prijave']}>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/prijave" element={<p>prijave</p>} />
          </Route>
          <Route path="/login" element={<AuthPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

const openDialog = async () => {
  renderLayout()
  await screen.findByText('prijave')
  await userEvent.click(screen.getByRole('button', { name: 'Odjava' }))
  return screen.findByRole('dialog')
}

describe('Layout', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('asks before signing out, as the design does', async () => {
    const fetchMock = signedInThen()

    await openDialog()

    expect(screen.getByRole('heading', { name: 'Odjaviti se?' })).toBeInTheDocument()
    // Only the session check so far: asking is not signing out.
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('signs out and says so on the sign-in card', async () => {
    signedInThen(new Response(null, { status: 204 }))
    await openDialog()

    await userEvent.click(screen.getByRole('button', { name: 'Odjavi se' }))

    expect(await screen.findByText('Odjavljen si. Vidimo se uskoro.')).toBeInTheDocument()
  })

  it('keeps the session when the visitor cancels', async () => {
    const fetchMock = signedInThen()
    await openDialog()

    await userEvent.click(screen.getByRole('button', { name: 'Otkaži' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('prijave')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('closes on Escape', async () => {
    signedInThen()
    await openDialog()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('puts the keyboard inside the dialog', async () => {
    signedInThen()
    await openDialog()

    expect(screen.getByRole('button', { name: 'Otkaži' })).toHaveFocus()
  })
})
