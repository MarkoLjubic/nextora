import {
  profileSchema,
  workExperienceSchema,
  type ProfileDto,
  type WorkExperienceDto,
} from './profile.schemas.js';

const A_JOB: WorkExperienceDto = {
  role: 'Frontend developer',
  company: 'Teklo d.o.o.',
  fromMonth: 3,
  fromYear: 2022,
  toMonth: null,
  toYear: null,
  isCurrent: true,
  description: 'Built a dashboard used by 15,000 people.',
};

const A_PROFILE: ProfileDto = {
  name: 'Marko Petrović',
  title: 'Frontend developer',
  phone: '+381 64 123 4567',
  city: 'Belgrade',
  linkedin: 'linkedin.com/in/markopetrovic',
  summary: 'Frontend developer with six years of experience.',
  languages: 'Serbian (native), English (C1)',
  school: 'Faculty of Electrical Engineering, Belgrade',
  degree: 'Software engineering',
  skills: ['React', 'TypeScript'],
  experience: [A_JOB],
};

const reasonFor = (job: Partial<WorkExperienceDto>): string | undefined => {
  const result = workExperienceSchema.safeParse({ ...A_JOB, ...job });
  return result.success ? undefined : result.error.issues[0].message;
};

describe('workExperienceSchema', () => {
  it('accepts a current job with no end date', () => {
    expect(reasonFor({})).toBeUndefined();
  });

  it('accepts a finished job', () => {
    expect(
      reasonFor({ isCurrent: false, toMonth: 2, toYear: 2024 }),
    ).toBeUndefined();
  });

  it('accepts an end in the same month it started', () => {
    expect(
      reasonFor({ isCurrent: false, toMonth: 3, toYear: 2022 }),
    ).toBeUndefined();
  });

  it('refuses an end before the start, across a year boundary', () => {
    expect(reasonFor({ isCurrent: false, toMonth: 12, toYear: 2021 })).toBe(
      'The end date is before the start date.',
    );
  });

  it('refuses an earlier month in the starting year', () => {
    expect(reasonFor({ isCurrent: false, toMonth: 2, toYear: 2022 })).toBe(
      'The end date is before the start date.',
    );
  });

  it('refuses a current job that also ended', () => {
    expect(reasonFor({ toMonth: 2, toYear: 2024 })).toBe(
      'A job marked as current cannot have an end date.',
    );
  });

  it('refuses half an end date', () => {
    expect(reasonFor({ isCurrent: false, toYear: 2024 })).toBe(
      'An end date needs both a month and a year.',
    );
  });

  it.each([
    [{ role: '   ' }],
    [{ company: '' }],
    [{ fromMonth: 13 }],
    [{ fromMonth: 0 }],
    [{ fromYear: 1800 }],
  ])('refuses %o', (broken) => {
    expect(reasonFor(broken)).toBeDefined();
  });
});

describe('profileSchema', () => {
  it('accepts a filled profile', () => {
    expect(profileSchema.safeParse(A_PROFILE).success).toBe(true);
  });

  it('accepts an empty profile that still has a name', () => {
    expect(
      profileSchema.safeParse({
        ...A_PROFILE,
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
      }).success,
    ).toBe(true);
  });

  it('trims what it stores', () => {
    const parsed = profileSchema.parse({
      ...A_PROFILE,
      name: '  Marko Petrović  ',
      skills: [' React '],
    });

    expect(parsed.name).toBe('Marko Petrović');
    expect(parsed.skills).toEqual(['React']);
  });

  it.each([
    [{ name: 'M' }],
    [{ skills: Array.from({ length: 51 }, () => 'React') }],
    [{ skills: [''] }],
    [{ summary: 'x'.repeat(2001) }],
    [{ experience: Array.from({ length: 21 }, () => A_JOB) }],
  ])('refuses %o', (broken) => {
    expect(profileSchema.safeParse({ ...A_PROFILE, ...broken }).success).toBe(
      false,
    );
  });

  it('ignores an email, since the address is not changed here', () => {
    const parsed = profileSchema.parse({
      ...A_PROFILE,
      email: 'someone.else@example.com',
    });

    expect(parsed).not.toHaveProperty('email');
  });
});
