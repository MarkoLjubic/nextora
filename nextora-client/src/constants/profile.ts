/**
 * What the profile route accepts, copied from `profileSchema` on the server.
 * These are `maxLength` attributes rather than validation: they stop an
 * overflow before it is typed, and the server stays the authority on whether a
 * value is acceptable.
 */
export const PROFILE_LIMITS = {
  name: 120,
  title: 120,
  phone: 40,
  city: 80,
  linkedin: 200,
  summary: 2000,
  languages: 500,
  school: 160,
  degree: 160,
  skill: 60,
  skills: 50,
  role: 120,
  company: 120,
  description: 2000,
  experience: 20,
} as const

/** The server's floor for a year on a job. */
export const EARLIEST_YEAR = 1950

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const
