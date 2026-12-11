import type { INestApplication } from '@nestjs/common';
import { InMemoryMailTransport, MailTransport } from '@nestjs/mail';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { PasswordResetMail } from '../src/auth/password-reset.mailer.js';

// Needs the database running: docker compose up -d

const EMAIL = 'marko@example.com';
const PASSWORD = 'lozinka123';
const NEW_PASSWORD = 'nova-lozinka1';

/**
 * The session cookie is `Secure`, which superagent's jar will not store over
 * plain HTTP, so requests carry it by hand. That also keeps the test on the
 * same cookie production sets, rather than a relaxed one.
 */
const cookieOf = (response: request.Response): string =>
  (response.headers['set-cookie'] as unknown as string[])
    .map((cookie) => cookie.split(';')[0])
    .join('; ');

describe('Auth (e2e)', () => {
  const mailbox = new InMemoryMailTransport();
  let moduleRef: TestingModule;
  let app: INestApplication<App>;
  let dataSource: DataSource;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailTransport)
      .useValue(mailbox)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    dataSource = moduleRef.get(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE users, sessions, email_tokens');
    mailbox.clear();
  });

  const api = () => request(app.getHttpServer());

  const signUp = () =>
    api()
      .post('/api/auth/sign-up')
      .send({ name: 'Marko Petrović', email: EMAIL, password: PASSWORD });

  const signIn = (password: string) =>
    api().post('/api/auth/sign-in').send({ email: EMAIL, password });

  const me = (cookie: string) =>
    api().get('/api/auth/me').set('Cookie', cookie);

  it('signs an account up, reports the user, and signs it out again', async () => {
    const created = await signUp().expect(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      email: EMAIL,
      name: 'Marko Petrović',
      emailVerified: false,
    });

    const cookie = cookieOf(created);
    await me(cookie).expect(200, created.body);

    await api().post('/api/auth/sign-out').set('Cookie', cookie).expect(204);
    // The session is gone from the store, so the cookie it left behind is dead.
    await me(cookie).expect(401);

    const signedIn = await signIn(PASSWORD).expect(200);
    await me(cookieOf(signedIn)).expect(200, created.body);
  });

  it('refuses a second account on the same address', async () => {
    await signUp().expect(201);

    await api()
      .post('/api/auth/sign-up')
      .send({ name: 'Someone Else', email: EMAIL, password: PASSWORD })
      .expect(409);
  });

  it('answers the same for a wrong password and an unknown address', async () => {
    await signUp().expect(201);

    await signIn('wrong-password').expect(401);
    await api()
      .post('/api/auth/sign-in')
      .send({ email: 'nobody@example.com', password: PASSWORD })
      .expect(401);
  });

  it('refuses a password under eight characters', async () => {
    await api()
      .post('/api/auth/sign-up')
      .send({ name: 'Marko Petrović', email: EMAIL, password: 'kratka' })
      .expect(400);
  });

  it('resets a forgotten password, which signs out whoever knew the old one', async () => {
    const created = await signUp().expect(201);
    const cookieThatKnewTheOldPassword = cookieOf(created);
    // Live before the reset, so the 401 after it means the reset ended it.
    await me(cookieThatKnewTheOldPassword).expect(200);

    await api()
      .post('/api/auth/password/forgot')
      .send({ email: EMAIL })
      .expect(202);

    // The route answers before the mail is on its way, so wait for it.
    const mail = await vi.waitFor(() =>
      mailbox.assertSent({ to: EMAIL, mail: PasswordResetMail }),
    );
    const token = mail.link('/reset-password').searchParams.get('token');

    await api()
      .post('/api/auth/password/reset')
      .send({ token, password: NEW_PASSWORD })
      .expect(200);

    await me(cookieThatKnewTheOldPassword).expect(401);
    await signIn(PASSWORD).expect(401);
    await signIn(NEW_PASSWORD).expect(200);

    // One link, one password.
    await api()
      .post('/api/auth/password/reset')
      .send({ token, password: 'treca-lozinka' })
      .expect(400);
  });

  it('says nothing about an unknown address asking for a reset', async () => {
    await api()
      .post('/api/auth/password/forgot')
      .send({ email: 'nobody@example.com' })
      .expect(202);

    await vi.waitFor(() => expect(mailbox.mails).toHaveLength(0));
  });
});
