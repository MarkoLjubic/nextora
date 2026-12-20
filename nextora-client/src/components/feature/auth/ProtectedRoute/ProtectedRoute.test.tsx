import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../../../../contexts/AuthProvider'
import type { User } from '../../../../types/auth'
import { ProtectedRoute } from './ProtectedRoute'

const MARKO: User = {
  id: '4f1e',
  email: 'marko@example.com',
  name: 'Marko Petrović',
  emailVerified: false,
}

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/applications" element={<p>applications</p>} />
          </Route>
          <Route path="/login" element={<p>sign in</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

describe('ProtectedRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  // The reason this guard waits: deciding before the session check answers
  // would send everyone who reloads a protected page to /login.
  it('shows neither the page nor the sign-in screen while the session is being checked', () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}))

    renderAt('/applications')

    expect(screen.queryByText('applications')).not.toBeInTheDocument()
    expect(screen.queryByText('sign in')).not.toBeInTheDocument()
  })

  it('shows the page once the session turns out to be live', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(MARKO), { status: 200 }),
    )

    renderAt('/applications')

    expect(await screen.findByText('applications')).toBeInTheDocument()
  })

  it('sends a visitor with no session to the sign-in screen', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 }),
    )

    renderAt('/applications')

    expect(await screen.findByText('sign in')).toBeInTheDocument()
  })
})
