import { accountEmail } from './account-email.js';

describe('accountEmail', () => {
  it('reads the address a body names, in stored form', () => {
    expect(accountEmail({ body: { email: '  Marko@Example.COM ' } })).toBe(
      'marko@example.com',
    );
  });

  it('is empty when the body names no account', () => {
    expect(accountEmail({})).toBe('');
    expect(accountEmail({ body: {} })).toBe('');
  });

  // The guard runs before validation, so the body is whatever was posted.
  it('is empty when email is not a string', () => {
    expect(accountEmail({ body: { email: 42 } })).toBe('');
    expect(accountEmail({ body: { email: ['a@b.com'] } })).toBe('');
  });
});
