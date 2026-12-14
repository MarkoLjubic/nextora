export interface User {
  id: string
  email: string
  name: string
  /** Whether the owner proved the address; email verification is not built yet. */
  emailVerified: boolean
}
