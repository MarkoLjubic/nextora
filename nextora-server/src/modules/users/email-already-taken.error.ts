/**
 * The unique index on `users.email` rejected an insert. Thrown instead of the
 * driver's error so callers don't have to know Postgres error codes.
 */
export class EmailAlreadyTakenError extends Error {
  constructor(readonly email: string) {
    super(`Email already taken: ${email}`);
    this.name = 'EmailAlreadyTakenError';
  }
}
