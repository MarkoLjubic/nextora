import type { INestApplication } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import type {
  Education,
  License,
  Profile,
  ProfileLanguage,
  WorkExperience,
} from '../src/modules/profile/profile.js';
import type { ProfileDto } from '../src/modules/profile/profile.schemas.js';
import {
  address,
  bootstrapApp,
  cookieOf,
  PASSWORD,
  resetThrottler,
  truncateAll,
} from './support.js';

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

const A_LICENCE: License = {
  name: 'AWS Solutions Architect',
  issuer: 'Amazon Web Services',
  issuedMonth: 5,
  issuedYear: 2023,
  expiresMonth: 5,
  expiresYear: 2026,
  credentialId: 'AWS-SAA-7781',
  credentialUrl: 'aws.amazon.com/verification/7781',
};

/** No expiry and nothing to check it by, which the schema allows. */
const A_LASTING_LICENCE: License = {
  name: 'Scrum Master',
  issuer: '',
  issuedMonth: 2,
  issuedYear: 2021,
  expiresMonth: null,
  expiresYear: null,
  credentialId: '',
  credentialUrl: '',
};

const A_NATIVE_LANGUAGE: ProfileLanguage = { name: 'Serbian', level: 'native' };
const A_LEARNT_LANGUAGE: ProfileLanguage = { name: 'English', level: 'C1' };

const A_DEGREE: Education = {
  school: 'Faculty of Electrical Engineering, Belgrade',
  degree: 'Software engineering',
  fromMonth: 10,
  fromYear: 2016,
  toMonth: 9,
  toYear: 2020,
};

/** Undated, which is the entry the design asks for. */
const AN_EARLIER_DEGREE: Education = {
  school: 'Ninth Belgrade Gymnasium',
  degree: 'Natural sciences and mathematics',
  fromMonth: null,
  fromYear: null,
  toMonth: null,
  toYear: null,
};

const FILLED_IN: ProfileDto = {
  name: 'Marko Petrović',
  title: 'Frontend developer',
  phone: '+381 64 123 4567',
  city: 'Belgrade',
  linkedin: 'linkedin.com/in/markopetrovic',
  summary: 'Frontend developer with six years of experience.',
  languages: [A_NATIVE_LANGUAGE, A_LEARNT_LANGUAGE],
  education: [A_DEGREE, AN_EARLIER_DEGREE],
  skills: ['React', 'TypeScript', 'GraphQL'],
  experience: [CURRENT_JOB, EARLIER_JOB],
  licenses: [A_LICENCE, A_LASTING_LICENCE],
};

describe('Profile (e2e)', () => {
  let moduleRef: TestingModule;
  let app: INestApplication<App>;
  let dataSource: DataSource;

  beforeAll(async () => {
    ({ moduleRef, app } = await bootstrapApp());
    dataSource = moduleRef.get(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await truncateAll(dataSource);
    resetThrottler(moduleRef);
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
      languages: [],
      skills: [],
      education: [],
      experience: [],
      licenses: [],
    } satisfies Profile);
  });

  it('round-trips the whole document, every list in order', async () => {
    const cookie = await accountFor('round-trip');

    const saved = await putProfile(cookie, FILLED_IN).expect(200);
    expect(saved.body).toEqual({ ...FILLED_IN, email: address('round-trip') });

    const { body } = await getProfile(cookie).expect(200);
    expect(body).toEqual({ ...FILLED_IN, email: address('round-trip') });
    expect(body.experience.map((job: WorkExperience) => job.company)).toEqual([
      'Teklo d.o.o.',
      'Pikselarnica',
    ]);
    expect(body.education.map((one: Education) => one.school)).toEqual([
      'Faculty of Electrical Engineering, Belgrade',
      'Ninth Belgrade Gymnasium',
    ]);
    expect(body.languages).toEqual([A_NATIVE_LANGUAGE, A_LEARNT_LANGUAGE]);
    expect(body.licenses.map((one: License) => one.name)).toEqual([
      'AWS Solutions Architect',
      'Scrum Master',
    ]);
  });

  it('refuses a licence whose expiry precedes its issue', async () => {
    const cookie = await accountFor('bad-licence');

    const { body } = await putProfile(cookie, {
      ...FILLED_IN,
      licenses: [{ ...A_LICENCE, expiresMonth: 4, expiresYear: 2023 }],
    }).expect(400);

    expect(body.message).toEqual([
      'licenses.0.expiresMonth: The expiry date is before the issue date.',
    ]);
  });

  it('refuses a language level outside the seven, naming the field', async () => {
    const cookie = await accountFor('bad-level');

    const { body } = await putProfile(cookie, {
      ...FILLED_IN,
      languages: [{ name: 'English', level: 'fluent' }],
    }).expect(400);

    expect(body.message).toEqual([
      expect.stringContaining('languages.0.level'),
    ]);
  });

  it.each([
    [
      'half a start date',
      { ...A_DEGREE, fromMonth: null },
      'fromMonth',
      'A start date needs both a month and a year.',
    ],
    [
      'an end before the start',
      { ...A_DEGREE, toMonth: 9, toYear: 2015 },
      'toMonth',
      'The end date is before the start date.',
    ],
  ])('refuses a school with %s', async (_case, one, field, expected) => {
    const cookie = await accountFor(`bad-school-${_case.replace(/ /g, '-')}`);

    const { body } = await putProfile(cookie, {
      ...FILLED_IN,
      education: [one],
    }).expect(400);

    expect(body.message).toEqual([`education.0.${field}: ${expected}`]);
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
    [
      'a finished job with no end date',
      { ...EARLIER_JOB, toMonth: null, toYear: null },
      'A job that is not current needs an end date.',
    ],
  ])('refuses %s', async (_case, job, expected) => {
    const cookie = await accountFor(`invalid-${_case.replace(/ /g, '-')}`);

    const { body } = await putProfile(cookie, {
      ...FILLED_IN,
      experience: [job],
    }).expect(400);

    // The path tells the client which card to mark, and which field in it.
    expect(body.message).toEqual([`experience.0.toMonth: ${expected}`]);
  });

  /**
   * The `account` throttler counts every request whose body names an email, and
   * the document this route answers with carries the account's own address. A
   * client that saves back what it read is the ordinary case, so it must not run
   * into a limit meant for guessing at passwords.
   */
  it('takes save after save of the document it just answered with', async () => {
    const cookie = await accountFor('resaved');
    const { body } = await getProfile(cookie).expect(200);

    for (let save = 1; save <= 6; save++) {
      await putProfile(cookie, { ...body, title: `Developer ${save}` }).expect(
        200,
      );
    }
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
