const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

/** A response the API answered with, outside the 2xx range. */
export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`API answered ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

interface ApiRequest {
  method?: 'GET' | 'POST'
  body?: unknown
}

/**
 * Every call carries the session cookie: it is HttpOnly, so this is the only
 * way the browser proves who is signed in. Without `credentials` the API would
 * see an anonymous request and answer 401.
 */
export async function apiFetch<T>(
  path: string,
  { method = 'GET', body }: ApiRequest = {},
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  const payload = await readBody(response)

  if (!response.ok) {
    throw new ApiError(response.status, payload)
  }

  return payload as T
}

/**
 * Sign-out, forgot and reset answer with no body at all, and an error from
 * something in front of the API may not be JSON, so neither case should come
 * back as a parse error instead of the status that explains it.
 */
async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) {
    return undefined
  }

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
