import { normalizeEmail } from '../users/normalize-email.js';

/**
 * The address a request body names, in the form accounts are stored under, or
 * '' when it names none. The throttler guard runs before validation, so the
 * body is whatever was posted: `email` may be missing or not a string.
 */
export function accountEmail(req: { body?: { email?: unknown } }): string {
  const email = req.body?.email;
  return typeof email === 'string' ? normalizeEmail(email) : '';
}
