import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import {
  ThrottlerStorage,
  type ThrottlerStorageService,
} from '@nestjs/throttler';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import type { Profile, WorkExperience } from '../src/profile/profile.js';
import type { ProfileDto } from '../src/profile/profile.schemas.js';

// Needs the database running: docker compose up -d

const PASSWORD = 'river-stone-42';

/** A separate address per spec, so none of them spends another's rate limit. */
const address = (spec: string) => `marko+${spec}@example.com`;

/** The session cookie is Secure, which superagent's jar drops over plain HTTP. */
const cookieOf = (response: request.Response): string =>
  (response.headers['set-cookie'] as unknown as string[])
    .map((cookie) => cookie.split(';')[0])
    .join('; ');

const CURRENT_JOB: WorkExperience = {
  role: 'Frontend developer',
  company: 'Teklo d.o.o.',
  fromMonth: 3,
  fromYear: 2022,
  toMonth: null,
  toYear: null,
  isCurrent: true,
  description: 'Built a dashboard used by 15,000 people.',
};

const EARLIER_JOB: WorkExperience = {
  role: 'Junior web developer',
  company: 'Pikselarnica',
  fromMonth: 9,
  fromYear: 2020,
  toMonth: 2,
  toYear: 2022,
  isCurrent: false,
  description: 'Led the migration from jQuery to React.',
};

const FILLED_IN: ProfileDto = {
  name: 'Marko Petrović',
  title: 'Frontend developer',
  phone: '+381 64 123 4567',
  city: 'Belgrade',
  linkedin: 'linkedin.com/in/markopetrovic',
  summary: 'Frontend developer with six years of experience.',
  languages: 'Serbian (native), English (C1)',
  school: 'Faculty of Electrical Engineering, Belgrade',
  degree: 'Software engineering',
  skills: ['React', 'TypeScript', 'GraphQL'],
  experience: [CURRENT_JOB, EARLIER_JOB],
};

describe('Profile (e2e)', () => {
  let moduleRef: TestingModule;
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let throttler: ThrottlerStorageService;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    dataSource = moduleRef.get(DataSource);
    throttler = moduleRef.get<ThrottlerStorageService>(ThrottlerStorage);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE users, sessions, email_tokens CASCADE');
    throttler.onApplicationShutdown();
  });

  const api = () => request(app.getHttpServer());

  /** A signed-up account, as the cookie its session left behind. */
  const accountFor = async (spec: string, name = 'Marko Petrović') => {
    const created = await api()
      .post('/api/auth/sign-up')
      .send({ name, email: address(spec), password: PASSWORD })
      .expect(201);

    return cookieOf(created);
  };

  const getProfile = (cookie: string) =>
    api().get('/api/profile').set('Cookie', cookie);

  const putProfile = (cookie: string, body: unknown) =>
    api().put('/api/profile').set('Cookie', cookie).send(body);

  it('is not public', async () => {
    await api().get('/api/profile').expect(401);
    await api().put('/api/profile').send(FILLED_IN).expect(401);
  });

  it('starts as an empty document carrying the account itself', async () => {
    const cookie = await accountFor('empty');

    const { body } = await getProfile(cookie).expect(200);

    expect(body).toEqual({
      name: 'Marko Petrović',
      email: address('empty'),
      title: '',
      phone: '',
      city: '',
      linkedin: '',
      summary: '',
      languages: '',
      school: '',
      degree: '',
      skills: [],
      experience: [],
    } satisfies Profile);
  });

  it('round-trips the whole document, jobs in order', async () => {
    const cookie = await accountFor('round-trip');

    const saved = await putProfile(cookie, FILLED_IN).expect(200);
    expect(saved.body).toEqual({ ...FILLED_IN, email: address('round-trip') });

    const { body } = await getProfile(cookie).expect(200);
    expect(body).toEqual({ ...FILLED_IN, email: address('round-trip') });
    expect(body.experience.map((job: WorkExperience) => job.company)).toEqual([
      'Teklo d.o.o.',
      'Pikselarnica',
    ]);
  });

  it('drops the jobs a later save leaves out', async () => {
    const cookie = await accountFor('shorter');
    await putProfile(cookie, FILLED_IN).expect(200);

    await putProfile(cookie, {
      ...FILLED_IN,
      experience: [CURRENT_JOB],
    }).expect(200);

    const { body } = await getProfile(cookie).expect(200);
    expect(body.experience).toEqual([CURRENT_JOB]);
  });

  it('saves the name onto the account, where /auth/me reads it', async () => {
    const cookie = await accountFor('renamed');

    await putProfile(cookie, { ...FILLED_IN, name: 'Marko P' }).expect(200);

    const { body } = await api()
      .get('/api/auth/me')
      .set('Cookie', cookie)
      .expect(200);
    expect(body.name).toBe('Marko P');
  });

  it.each([
    [
      'an end before its start',
      { ...EARLIER_JOB, toMonth: 12, toYear: 2019 },
      'The end date is before the start date.',
    ],
    [
      'a current job that also ended',
      { ...CURRENT_JOB, toMonth: 2, toYear: 2024 },
      'A job marked as current cannot have an end date.',
    ],
  ])('refuses %s', async (_case, job, expected) => {
    const cookie = await accountFor(`invalid-${String(job.toYear)}`);

    const { body } = await putProfile(cookie, {
      ...FILLED_IN,
      experience: [job],
    }).expect(400);

    // The index tells the client which card to mark.
    expect(body.message).toEqual([`experience.0: ${expected}`]);
  });

  it('keeps one account out of the profile belonging to another', async () => {
    const mine = await accountFor('mine');
    const theirs = await accountFor('theirs', 'Someone Else');
    await putProfile(mine, FILLED_IN).expect(200);

    const { body } = await getProfile(theirs).expect(200);

    expect(body.email).toBe(address('theirs'));
    expect(body.title).toBe('');
    expect(body.experience).toEqual([]);
  });
});
