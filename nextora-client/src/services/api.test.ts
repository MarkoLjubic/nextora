import { ApiError, apiFetch } from './api'

const respond = (body: BodyInit | null, init: ResponseInit) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body, init))

describe('apiFetch', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sends the session cookie and the path under the API base', async () => {
    const fetchMock = respond('{"id":"1"}', { status: 200 })

    await apiFetch('/auth/me')

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/auth/me',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    )
  })

  it('sends a body as JSON', async () => {
    const fetchMock = respond('{"id":"1"}', { status: 201 })

    await apiFetch('/auth/sign-in', {
      method: 'POST',
      body: { email: 'marko@example.com' },
    })

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: { 'content-type': 'application/json' },
        body: '{"email":"marko@example.com"}',
      }),
    )
  })

  // sign-out answers 204, forgot answers 202, both with nothing in the body.
  it.each([204, 202])('resolves to undefined for %i with no body', async (status) => {
    respond(null, { status })

    await expect(apiFetch('/auth/sign-out', { method: 'POST' })).resolves.toBeUndefined()
  })

  it('throws ApiError carrying the status and the body', async () => {
    respond('{"message":"Invalid email or password"}', { status: 401 })

    const failure = await apiFetch('/auth/sign-in', { method: 'POST' }).catch(
      (error: unknown) => error,
    )

    expect(failure).toBeInstanceOf(ApiError)
    expect(failure).toMatchObject({
      status: 401,
      body: { message: 'Invalid email or password' },
    })
  })

  it('does not turn a non-JSON error into a parse error', async () => {
    respond('<html>502</html>', { status: 502 })

    const failure = await apiFetch('/auth/me').catch((error: unknown) => error)

    expect(failure).toBeInstanceOf(ApiError)
    expect(failure).toMatchObject({ status: 502, body: '<html>502</html>' })
  })
})
