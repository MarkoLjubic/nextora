import { normalizeEmail } from './normalize-email.js';

describe('normalizeEmail', () => {
  it('trims surrounding space and lowercases', () => {
    expect(normalizeEmail('  Marko.Petrovic@Example.COM ')).toBe(
      'marko.petrovic@example.com',
    );
  });

  it('folds an accent written as two code points onto the same address', () => {
    const precomposed = 'n\u00e9xtora@example.com';
    const decomposed = 'ne\u0301xtora@example.com';

    expect(decomposed).not.toBe(precomposed);
    expect(normalizeEmail(decomposed)).toBe(normalizeEmail(precomposed));
  });
});
