import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../../context/AuthProvider'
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
          <Route path="/register" element={<p>registracija</p>} />
          <Route path="/prijave" element={<p>prijave</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

const signInWith = async (email: string, password: string) => {
  await userEvent.type(screen.getByLabelText('Email'), email)
  if (password) {
    await userEvent.type(screen.getByLabelText('Lozinka'), password)
  }
  await userEvent.click(screen.getByRole('button', { name: /Prijavi se/ }))
}

describe('AuthPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('signs in and lands on the page the visitor was headed for', async () => {
    noSessionThen(json(MARKO, 200))
    renderPage()
    await screen.findByRole('heading', { name: 'Dobro došao nazad' })

    await signInWith(MARKO.email, PASSWORD)

    expect(await screen.findByText('prijave')).toBeInTheDocument()
  })

  it('says what is wrong before asking the API', async () => {
    const fetchMock = noSessionThen()
    renderPage()
    await screen.findByRole('heading', { name: 'Dobro došao nazad' })

    await signInWith('marko', '')

    expect(await screen.findByRole('alert')).toHaveTextContent('Email adresa nije ispravna.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('turns a refused sign-in into the wording the design uses', async () => {
    noSessionThen(json({ message: 'Invalid email or password' }, 401))
    renderPage()
    await screen.findByRole('heading', { name: 'Dobro došao nazad' })

    await signInWith(MARKO.email, 'wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent('Pogrešan email ili lozinka.')
  })

  it('reveals the password on request', async () => {
    noSessionThen()
    renderPage()
    await screen.findByRole('heading', { name: 'Dobro došao nazad' })
    await userEvent.type(screen.getByLabelText('Lozinka'), PASSWORD)

    expect(screen.getByLabelText('Lozinka')).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Prikaži lozinku' }))
    expect(screen.getByLabelText('Lozinka')).toHaveAttribute('type', 'text')
  })

  it('switches to registration through the segmented control', async () => {
    noSessionThen()
    renderPage()
    await screen.findByRole('heading', { name: 'Dobro došao nazad' })

    await userEvent.click(screen.getByRole('radio', { name: 'Registracija' }))

    expect(await screen.findByText('registracija')).toBeInTheDocument()
  })

  it('shows the notice a sign-out or a reset left behind', async () => {
    noSessionThen()
    render(
      <MemoryRouter
        initialEntries={[
          { pathname: '/login', state: { notice: 'Odjavljen si. Vidimo se uskoro.' } },
        ]}
      >
        <AuthProvider>
          <AuthPage />
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByText('Odjavljen si. Vidimo se uskoro.')).toBeInTheDocument()
  })
})
