import { z } from 'zod';

/**
 * Years are a fixed range rather than "not in the future": the schema is built
 * when the module loads, so a current-year bound would freeze on the day the
 * server started and begin refusing valid input after New Year.
 */
const EARLIEST_YEAR = 1950;
const LATEST_YEAR = 2100;

const month = z.int().min(1).max(12);
const year = z.int().min(EARLIEST_YEAR).max(LATEST_YEAR);

/** A month and a year as one number, so two dates compare in one step. */
const asMonths = (y: number, m: number) => y * 12 + m;

export const workExperienceSchema = z
  .object({
    role: z.string().trim().min(1).max(120),
    company: z.string().trim().min(1).max(120),
    fromMonth: month,
    fromYear: year,
    toMonth: month.nullable(),
    toYear: year.nullable(),
    isCurrent: z.boolean(),
    description: z.string().max(2000),
  })
  .refine(
    ({ isCurrent, toMonth, toYear }) =>
      !isCurrent || (toMonth === null && toYear === null),
    { message: 'A job marked as current cannot have an end date.' },
  )
  .refine(({ toMonth, toYear }) => (toMonth === null) === (toYear === null), {
    message: 'An end date needs both a month and a year.',
  })
  .refine(
    ({ fromMonth, fromYear, toMonth, toYear }) =>
      toMonth === null ||
      toYear === null ||
      asMonths(toYear, toMonth) >= asMonths(fromYear, fromMonth),
    { message: 'The end date is before the start date.' },
  );
export type WorkExperienceDto = z.infer<typeof workExperienceSchema>;

/**
 * The whole document the profile screen saves at once. Every field is bounded:
 * without a cap, one request could write megabytes into a row.
 *
 * `email` is deliberately absent — it is what the account signs in with, and
 * changing it needs a verification flow this route does not have.
 */
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  title: z.string().trim().max(120),
  phone: z.string().trim().max(40),
  city: z.string().trim().max(80),
  linkedin: z.string().trim().max(200),
  summary: z.string().max(2000),
  languages: z.string().max(500),
  school: z.string().trim().max(160),
  degree: z.string().trim().max(160),
  skills: z.array(z.string().trim().min(1).max(60)).max(50),
  experience: z.array(workExperienceSchema).max(20),
});
export type ProfileDto = z.infer<typeof profileSchema>;
