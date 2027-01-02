/**
 * A user as the rest of the application sees one. The password hash is not part
 * of the type, so a user can be returned from a route or written to a log
 * without leaking it.
 */
export interface User {
  id: string;
  email: string;
  name: string;
  /** Whether the owner proved the address; email verification sets it. */
  emailVerified: boolean;
}
