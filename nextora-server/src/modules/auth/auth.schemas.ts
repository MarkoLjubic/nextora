import { z } from 'zod';

/**
 * Addresses are trimmed before they are checked: people paste them with a
 * trailing space, and z.email() would reject that outright. Case and Unicode
 * form are UsersRepository's to normalize, on the way in and on every lookup.
 */
const email = z.string().trim().pipe(z.email());

/**
 * What a password has to be when one is being set, at sign-up or through a
 * reset. The design asks for at least 8 characters and says so on the form.
 */
const newPassword = z.string().min(8).max(128);

export const signUpSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email,
  password: newPassword,
});
export type SignUpDto = z.infer<typeof signUpSchema>;

/** No minimum here, so a password stored under an older rule still works. */
export const signInSchema = z.object({
  email,
  password: z.string().min(1),
});
export type SignInDto = z.infer<typeof signInSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;

/** The token out of the mailed link, and the password it sets. */
export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: newPassword,
});
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
