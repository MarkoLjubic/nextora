import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../../../../contexts/AuthProvider'
import { AuthPage } from '../../../../features/auth/AuthPage'
import type { User } from '../../../../types/auth'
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
    <MemoryRouter initialEntries={['/applications']}>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/applications" element={<p>applications</p>} />
          </Route>
          <Route path="/login" element={<AuthPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

// The header button and the dialog's confirm both read "Sign out", which is
// fine on screen and ambiguous in a query, so the dialog's own is scoped.
const openDialog = async () => {
  renderLayout()
  await screen.findByText('applications')
  await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  return screen.findByRole('dialog')
}

const confirm = (dialog: HTMLElement) => within(dialog).getByRole('button', { name: 'Sign out' })

describe('Layout', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('asks before signing out, as the design does', async () => {
    const fetchMock = signedInThen()

    await openDialog()

    expect(screen.getByRole('heading', { name: 'Sign out?' })).toBeInTheDocument()
    // Only the session check so far: asking is not signing out.
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('signs out and says so on the sign-in card', async () => {
    signedInThen(new Response(null, { status: 204 }))
    const dialog = await openDialog()

    await userEvent.click(confirm(dialog))

    expect(await screen.findByText('You are signed out. See you soon.')).toBeInTheDocument()
  })

  it('keeps the session when the visitor cancels', async () => {
    const fetchMock = signedInThen()
    await openDialog()

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('applications')).toBeInTheDocument()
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

    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })
})
