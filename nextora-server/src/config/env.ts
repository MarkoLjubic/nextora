import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  /**
   * Where the web app runs. It is what CORS allows, whose pages may use the
   * session cookie, and where a mailed reset link has to land.
   */
  CORS_ORIGIN: z.string().min(1).default('http://localhost:5173'),

  MAIL_FROM: z.string().min(1).default('Nextora <nalog@nextora.local>'),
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
