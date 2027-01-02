import { z } from 'zod';
import { LANGUAGE_LEVELS } from './profile.js';

/**
 * Years are a fixed range rather than "not in the future": the schema is built
 * when the module loads, so a current-year bound would freeze on the day the
 * server started and begin refusing valid input after New Year.
 */
const EARLIEST_YEAR = 1950;
const LATEST_YEAR = 2100;

const month = z.int().min(1).max(12);
const year = z.int().min(EARLIEST_YEAR).max(LATEST_YEAR);

/**
 * A date that may be absent is stored as null, and a client that leaves the key
 * out means the same thing as one that sends null: an empty date field in a
 * form is usually dropped by `JSON.stringify` rather than serialised.
 *
 * A job's end is optional; on a school both ends are.
 */
const optionalMonth = month.nullish().transform((value) => value ?? null);
const optionalYear = year.nullish().transform((value) => value ?? null);

/** A month and a year as one number, so two dates compare in one step. */
const asMonths = (y: number, m: number) => y * 12 + m;

export const workExperienceSchema = z
  .object({
    role: z.string().trim().min(1).max(120),
    company: z.string().trim().min(1).max(120),
    fromMonth: month,
    fromYear: year,
    toMonth: optionalMonth,
    toYear: optionalYear,
    isCurrent: z.boolean(),
    description: z.string().trim().max(2000),
  })
  /**
   * Every issue names the field the form should mark rather than the job alone:
   * answering 400 from the schema instead of letting a database constraint fail
   * is only worth it if the answer says which input is wrong.
   *
   * A job is either current with no end date, or finished with both halves of
   * one — "neither" would store a row the client cannot render, since it has
   * neither an end date to show nor a reason to show "to date" instead.
   */
  .superRefine(({ fromMonth, fromYear, toMonth, toYear, isCurrent }, ctx) => {
    const fail = (path: 'toMonth' | 'toYear', message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message });

    if (isCurrent) {
      if (toMonth !== null || toYear !== null) {
        fail('toMonth', 'A job marked as current cannot have an end date.');
      }
      return;
    }

    if (toMonth === null && toYear === null) {
      fail('toMonth', 'A job that is not current needs an end date.');
      return;
    }

    if (toMonth === null || toYear === null) {
      fail(
        toMonth === null ? 'toMonth' : 'toYear',
        'An end date needs both a month and a year.',
      );
      return;
    }

    if (asMonths(toYear, toMonth) < asMonths(fromYear, fromMonth)) {
      fail('toMonth', 'The end date is before the start date.');
    }
  });
export type WorkExperienceDto = z.infer<typeof workExperienceSchema>;

/**
 * A school. Neither `school` nor `degree` has a minimum: the screen saves back
 * the document it read, and the column these rows were carried over from let
 * either half be empty, so requiring one here would answer 400 to a client that
 * changed nothing.
 *
 * Both dates are optional, so the rules are about halves rather than about
 * presence: a date is either absent or complete, and an end that is present may
 * not precede a start that is too.
 */
export const educationSchema = z
  .object({
    school: z.string().trim().max(160),
    degree: z.string().trim().max(160),
    fromMonth: optionalMonth,
    fromYear: optionalYear,
    toMonth: optionalMonth,
    toYear: optionalYear,
  })
  .superRefine(({ fromMonth, fromYear, toMonth, toYear }, ctx) => {
    const fail = (
      path: 'fromMonth' | 'fromYear' | 'toMonth' | 'toYear',
      message: string,
    ) => ctx.addIssue({ code: 'custom', path: [path], message });

    if ((fromMonth === null) !== (fromYear === null)) {
      fail(
        fromMonth === null ? 'fromMonth' : 'fromYear',
        'A start date needs both a month and a year.',
      );
    }

    if ((toMonth === null) !== (toYear === null)) {
      fail(
        toMonth === null ? 'toMonth' : 'toYear',
        'An end date needs both a month and a year.',
      );
    }

    if (
      fromMonth !== null &&
      fromYear !== null &&
      toMonth !== null &&
      toYear !== null &&
      asMonths(toYear, toMonth) < asMonths(fromYear, fromMonth)
    ) {
      fail('toMonth', 'The end date is before the start date.');
    }
  });
export type EducationDto = z.infer<typeof educationSchema>;

/**
 * A language and how well it is spoken. The level is checked here rather than
 * by a column constraint, which is why `profile_languages.level` is plain text:
 * a rejected value answers 400 naming the field, where the driver would raise a
 * 500 saying only that a constraint failed.
 */
export const profileLanguageSchema = z.object({
  name: z.string().trim().min(1).max(60),
  level: z.enum(LANGUAGE_LEVELS),
});
export type ProfileLanguageDto = z.infer<typeof profileLanguageSchema>;

/**
 * Kept as it was typed, so 'linkedin.com/in/marko' stays a bare address — but
 * the profile screen renders this as a link, and a value carrying a scheme of
 * its own must be one a browser may follow: `javascript:` in an href runs when
 * the owner clicks their own profile.
 */
const link = z
  .string()
  .trim()
  .max(200)
  .refine(
    (value) =>
      !/^[a-z][a-z0-9+.-]*:/i.test(value) || /^https?:\/\//i.test(value),
    { message: 'A link has to start with https:// or leave the scheme out.' },
  );

/**
 * A licence or certification. `name` has a minimum and `issuer` does not: a
 * nameless licence is not one, while the issuer is what makes a claim checkable
 * and not every certificate names one worth typing.
 *
 * The issue date is required, so the only rules are about the expiry — absent,
 * or complete and not before the issue. A job needs `isCurrent` to tell an
 * absent end date apart from an unfinished one; a licence that never expires
 * says so by having no expiry at all.
 */
export const licenseSchema = z
  .object({
    name: z.string().trim().min(1).max(160),
    issuer: z.string().trim().max(160),
    issuedMonth: month,
    issuedYear: year,
    expiresMonth: optionalMonth,
    expiresYear: optionalYear,
    credentialId: z.string().trim().max(120),
    credentialUrl: link,
  })
  .superRefine(
    ({ issuedMonth, issuedYear, expiresMonth, expiresYear }, ctx) => {
      const fail = (path: 'expiresMonth' | 'expiresYear', message: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message });

      if ((expiresMonth === null) !== (expiresYear === null)) {
        fail(
          expiresMonth === null ? 'expiresMonth' : 'expiresYear',
          'An expiry date needs both a month and a year.',
        );
        return;
      }

      if (
        expiresMonth !== null &&
        expiresYear !== null &&
        asMonths(expiresYear, expiresMonth) < asMonths(issuedYear, issuedMonth)
      ) {
        fail('expiresMonth', 'The expiry date is before the issue date.');
      }
    },
  );
export type LicenseDto = z.infer<typeof licenseSchema>;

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
  linkedin: link,
  summary: z.string().trim().max(2000),
  languages: z.array(profileLanguageSchema).max(20),
  skills: z.array(z.string().trim().min(1).max(60)).max(50),
  education: z.array(educationSchema).max(10),
  experience: z.array(workExperienceSchema).max(20),
  licenses: z.array(licenseSchema).max(20),
});
export type ProfileDto = z.infer<typeof profileSchema>;
