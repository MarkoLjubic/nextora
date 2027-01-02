import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InMemoryMailTransport, MailTransport } from '@nestjs/mail';
import type { TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { PasswordResetMail } from '../src/modules/auth/password-reset.mailer.js';
import type { Env } from '../src/config/env.js';
import {
  address,
  bootstrapApp,
  cookieOf,
  PASSWORD,
  resetThrottler,
  truncateAll,
} from './support.js';

const NEW_PASSWORD = 'copper-kettle-7';

describe('Auth (e2e)', () => {
  const mailbox = new InMemoryMailTransport();
  let moduleRef: TestingModule;
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let corsOrigin: string;

  beforeAll(async () => {
    ({ moduleRef, app } = await bootstrapApp((builder) =>
      builder.overrideProvider(MailTransport).useValue(mailbox),
    ));

    dataSource = moduleRef.get(DataSource);
    corsOrigin = moduleRef
      .get(ConfigService<Env, true>)
      .get('CORS_ORIGIN', { infer: true });
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateAll(dataSource);
    mailbox.clear();
    resetThrottler(moduleRef);
  });

  const api = () => request(app.getHttpServer());

  const signUp = (email: string) =>
    api()
      .post('/api/auth/sign-up')
      .send({ name: 'Marko Petrović', email, password: PASSWORD });

  const signIn = (email: string, password: string) =>
    api().post('/api/auth/sign-in').send({ email, password });

  const me = (cookie: string) =>
    api().get('/api/auth/me').set('Cookie', cookie);

  const tokenCountFor = async (email: string): Promise<number> => {
    const [row] = (await dataSource.query(
      'SELECT count(*)::int AS count FROM email_tokens WHERE email = $1',
      [email],
    )) as { count: number }[];
    return row.count;
  };

  // The entity glob belongs to the CLI data source alone. With it in the shared
  // options too, a run from TypeScript built metadata for every table twice,
  // from two different classes, and TypeORM had nothing to say about it.
  it('registers each table exactly once', () => {
    const tables = dataSource.entityMetadatas
      .map((entity) => entity.tableName)
      .sort();

    expect(tables).toEqual([
      'education',
      'email_tokens',
      'licenses',
      'profile_languages',
      'profiles',
      'sessions',
      'users',
      'work_experience',
    ]);
  });

  // Deliberately not sign-up or sign-in: SignInService refuses a cross-origin
  // sign-in itself, so a 403 there would pass with no CSRF protection at all.
  // `forgot` changes state and signs nobody in, so only enableCsrfProtection
  // can refuse it.
  it('refuses a state-changing request posted from another site', async () => {
    const email = address('csrf');

    await api()
      .post('/api/auth/password/forgot')
      .set('Origin', 'https://evil.example.com')
      .send({ email })
      .expect(403);

    await api()
      .post('/api/auth/password/forgot')
      .set('Origin', corsOrigin)
      .send({ email })
      .expect(202);
  });

  it('signs an account up, reports the user, and signs it out again', async () => {
    const email = address('sign-out');

    const created = await signUp(email).expect(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      email,
      name: 'Marko Petrović',
      emailVerified: false,
    });

    const cookie = cookieOf(created);
    await me(cookie).expect(200, created.body);

    await api().post('/api/auth/sign-out').set('Cookie', cookie).expect(204);
    // The session is gone from the store, so the cookie it left behind is dead.
    await me(cookie).expect(401);

    const signedIn = await signIn(email, PASSWORD).expect(200);
    await me(cookieOf(signedIn)).expect(200, created.body);
  });

  it('refuses a second account on the same address', async () => {
    const email = address('taken');
    await signUp(email).expect(201);

    await api()
      .post('/api/auth/sign-up')
      .send({ name: 'Someone Else', email, password: PASSWORD })
      .expect(409);
  });

  it('answers the same for a wrong password and an unknown address', async () => {
    const email = address('wrong-password');
    await signUp(email).expect(201);

    await signIn(email, 'wrong-password').expect(401);
    await api()
      .post('/api/auth/sign-in')
      .send({ email: 'nobody@example.com', password: PASSWORD })
      .expect(401);
  });

  it('refuses a password under eight characters', async () => {
    await api()
      .post('/api/auth/sign-up')
      .send({
        name: 'Marko Petrović',
        email: address('short'),
        password: 'short',
      })
      .expect(400);
  });

  it('resets a forgotten password, which signs out whoever knew the old one', async () => {
    const email = address('reset');

    const created = await signUp(email).expect(201);
    const cookieThatKnewTheOldPassword = cookieOf(created);
    // Live before the reset, so the 401 after it means the reset ended it.
    await me(cookieThatKnewTheOldPassword).expect(200);

    await api().post('/api/auth/password/forgot').send({ email }).expect(202);

    // The route answers before the mail is on its way, so wait for it.
    const mail = await vi.waitFor(() =>
      mailbox.assertSent({ to: email, mail: PasswordResetMail }),
    );
    const token = mail.link('/reset-password').searchParams.get('token');

    await api()
      .post('/api/auth/password/reset')
      .send({ token, password: NEW_PASSWORD })
      .expect(200);

    await me(cookieThatKnewTheOldPassword).expect(401);
    await signIn(email, PASSWORD).expect(401);
    await signIn(email, NEW_PASSWORD).expect(200);

    // One link, one password.
    await api()
      .post('/api/auth/password/reset')
      .send({ token, password: 'third-password' })
      .expect(400);
  });

  it('stops guessing at one account after five tries', async () => {
    const email = address('throttle');
    await signUp(email).expect(201);

    for (let attempt = 0; attempt < 5; attempt++) {
      await signIn(email, 'wrong-password').expect(401);
    }

    // The sixth never reaches the password check.
    await signIn(email, 'wrong-password').expect(429);
    // Another account from the same address still answers.
    await signIn(address('throttle-other'), PASSWORD).expect(401);
  });

  it('says nothing about an unknown address asking for a reset', async () => {
    const unknown = address('unknown');
    const known = address('silence');
    await signUp(known).expect(201);

    await api()
      .post('/api/auth/password/forgot')
      .send({ email: unknown })
      .expect(202);
    // The same route for an address that does exist, as a barrier: it has the
    // slower errand of the two — a lookup, a token and a mail — so once its
    // mail has landed, the request before it has had its turn.
    await api()
      .post('/api/auth/password/forgot')
      .send({ email: known })
      .expect(202);
    await vi.waitFor(() =>
      mailbox.assertSent({ to: known, mail: PasswordResetMail }),
    );

    mailbox.assertNotSent({ to: unknown });
    await expect(tokenCountFor(unknown)).resolves.toBe(0);
  });
});
