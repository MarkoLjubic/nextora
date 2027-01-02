/**
 * The form an address is stored in and looked up by. An `é` can arrive as one
 * code point or as `e` plus a combining accent: without NFC those would be two
 * separate accounts.
 */
export function normalizeEmail(email: string): string {
  return email.trim().normalize('NFC').toLowerCase();
}
