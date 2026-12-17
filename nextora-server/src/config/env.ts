import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  /**
   * Where the web app runs. It is what CORS allows, whose pages may use the
   * session cookie, and where a mailed reset link has to land.
   *
   * It has to be a bare origin. CSRF protection compares it to the browser's
   * Origin header, which carries no path and no trailing slash, so
   * `https://app.example.com/` would match nothing and refuse every POST the
   * web app makes — while also mailing out links with a double slash in them.
   */
  CORS_ORIGIN: z
    .url()
    // URL.parse rather than new URL: checks still run after z.url() rejects,
    // and a constructor that throws there would crash instead of report.
    .refine((value) => URL.parse(value)?.origin === value, {
      message: 'must be a bare origin, such as https://app.example.com',
    })
    .default('http://localhost:5173'),

  MAIL_FROM: z.string().min(1).default('Nextora <accounts@nextora.local>'),
  /** Unset in development: mail then goes to the application log instead. */
  SMTP_URL: z.string().min(1).optional(),

  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive(),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),
  DB_LOGGING: z.stringbool().default(false),
});

export type Env = z.infer<typeof envSchema>;
