import {
  educationSchema,
  licenseSchema,
  profileLanguageSchema,
  profileSchema,
  workExperienceSchema,
  type EducationDto,
  type LicenseDto,
  type ProfileDto,
  type ProfileLanguageDto,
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

const A_SCHOOL: EducationDto = {
  school: 'Faculty of Electrical Engineering, Belgrade',
  degree: 'Software engineering',
  fromMonth: null,
  fromYear: null,
  toMonth: null,
  toYear: null,
};

const A_LANGUAGE: ProfileLanguageDto = { name: 'Serbian', level: 'native' };

const A_LICENSE: LicenseDto = {
  name: 'AWS Solutions Architect',
  issuer: 'Amazon Web Services',
  issuedMonth: 5,
  issuedYear: 2023,
  expiresMonth: 5,
  expiresYear: 2026,
  credentialId: 'AWS-SAA-7781',
  credentialUrl: 'aws.amazon.com/verification/7781',
};

const A_PROFILE: ProfileDto = {
  name: 'Marko Petrović',
  title: 'Frontend developer',
  phone: '+381 64 123 4567',
  city: 'Belgrade',
  linkedin: 'linkedin.com/in/markopetrovic',
  summary: 'Frontend developer with six years of experience.',
  languages: [A_LANGUAGE, { name: 'English', level: 'C1' }],
  skills: ['React', 'TypeScript'],
  education: [A_SCHOOL],
  experience: [A_JOB],
  licenses: [A_LICENSE],
};

const resultFor = (job: Partial<WorkExperienceDto>) =>
  workExperienceSchema.safeParse({ ...A_JOB, ...job });

const reasonFor = (job: Partial<WorkExperienceDto>): string | undefined => {
  const result = resultFor(job);
  return result.success ? undefined : result.error.issues[0].message;
};

const fieldFor = (
  job: Partial<WorkExperienceDto>,
): PropertyKey[] | undefined => {
  const result = resultFor(job);
  return result.success ? undefined : [...result.error.issues[0].path];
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

  it('refuses a job that is neither current nor finished', () => {
    expect(reasonFor({ isCurrent: false })).toBe(
      'A job that is not current needs an end date.',
    );
  });

  it('reads a missing end date as no end date', () => {
    const { toMonth: _toMonth, toYear: _toYear, ...withoutEnd } = A_JOB;
    const result = workExperienceSchema.safeParse(withoutEnd);

    expect(result.success && result.data).toMatchObject({
      toMonth: null,
      toYear: null,
    });
  });

  it.each([
    [{ isCurrent: false, toYear: 2024 }, ['toMonth']],
    [{ isCurrent: false, toMonth: 2 }, ['toYear']],
    [{ toMonth: 2, toYear: 2024 }, ['toMonth']],
  ])('names the field %o should mark', (broken, path) => {
    expect(fieldFor(broken)).toEqual(path);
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

describe('educationSchema', () => {
  const resultForSchool = (one: Partial<EducationDto>) =>
    educationSchema.safeParse({ ...A_SCHOOL, ...one });

  const issueForSchool = (one: Partial<EducationDto>) => {
    const result = resultForSchool(one);
    if (result.success) {
      return undefined;
    }

    const [issue] = result.error.issues;
    return { field: [...issue.path], message: issue.message };
  };

  it('accepts an entry with no dates at all, as the design has it', () => {
    expect(resultForSchool({}).success).toBe(true);
  });

  it('accepts an entry dated at both ends', () => {
    const dated = { fromMonth: 10, fromYear: 2016, toMonth: 9, toYear: 2020 };
    expect(resultForSchool(dated).success).toBe(true);
  });

  it('accepts a start with no end, for a school still being attended', () => {
    expect(resultForSchool({ fromMonth: 10, fromYear: 2016 }).success).toBe(
      true,
    );
  });

  /**
   * Both halves empty is how the row the old `school`/`degree` columns were
   * carried over from could look, and the screen saves back what it read.
   */
  it('accepts an entry with neither a school nor a degree', () => {
    expect(resultForSchool({ school: '', degree: '' }).success).toBe(true);
  });

  it('refuses half a start date, naming the missing half', () => {
    expect(issueForSchool({ fromMonth: null, fromYear: 2016 })).toEqual({
      field: ['fromMonth'],
      message: 'A start date needs both a month and a year.',
    });
  });

  it('refuses half an end date, naming the missing half', () => {
    expect(
      issueForSchool({
        fromMonth: 10,
        fromYear: 2016,
        toMonth: 9,
        toYear: null,
      }),
    ).toEqual({
      field: ['toYear'],
      message: 'An end date needs both a month and a year.',
    });
  });

  it('refuses an end before the start', () => {
    expect(
      issueForSchool({
        fromMonth: 10,
        fromYear: 2016,
        toMonth: 9,
        toYear: 2015,
      }),
    ).toEqual({
      field: ['toMonth'],
      message: 'The end date is before the start date.',
    });
  });

  it('reads a missing date as no date', () => {
    const result = educationSchema.safeParse({
      school: 'Ninth Belgrade Gymnasium',
      degree: 'Natural sciences and mathematics',
    });

    expect(result.success && result.data).toMatchObject({
      fromMonth: null,
      fromYear: null,
      toMonth: null,
      toYear: null,
    });
  });
});

describe('profileLanguageSchema', () => {
  it.each([['native'], ['C2'], ['C1'], ['B2'], ['B1'], ['A2'], ['A1']])(
    'accepts %s as a level',
    (level) => {
      expect(
        profileLanguageSchema.safeParse({ name: 'English', level }).success,
      ).toBe(true);
    },
  );

  it.each([['fluent'], ['c1'], ['D1'], ['']])(
    'refuses %s as a level, naming the field',
    (level) => {
      const result = profileLanguageSchema.safeParse({
        name: 'English',
        level,
      });

      expect(result.success).toBe(false);
      expect(result.success || [...result.error.issues[0].path]).toEqual([
        'level',
      ]);
    },
  );

  it('trims the name and refuses an empty one', () => {
    expect(
      profileLanguageSchema.parse({ name: '  Serbian  ', level: 'native' })
        .name,
    ).toBe('Serbian');
    expect(
      profileLanguageSchema.safeParse({ name: '   ', level: 'native' }).success,
    ).toBe(false);
  });
});

describe('licenseSchema', () => {
  const issueForLicense = (one: Partial<LicenseDto>) => {
    const result = licenseSchema.safeParse({ ...A_LICENSE, ...one });
    if (result.success) {
      return undefined;
    }

    const [issue] = result.error.issues;
    return { field: [...issue.path], message: issue.message };
  };

  it('accepts a licence that expires', () => {
    expect(issueForLicense({})).toBeUndefined();
  });

  /** No expiry at all is a licence that does not expire, not a missing field. */
  it('accepts a licence with no expiry', () => {
    expect(
      issueForLicense({ expiresMonth: null, expiresYear: null }),
    ).toBeUndefined();
  });

  it('accepts an expiry in the month it was issued', () => {
    expect(
      issueForLicense({ expiresMonth: 5, expiresYear: 2023 }),
    ).toBeUndefined();
  });

  it('accepts one with neither a credential id nor a URL', () => {
    expect(
      issueForLicense({ credentialId: '', credentialUrl: '' }),
    ).toBeUndefined();
  });

  it('accepts an issuer left empty', () => {
    expect(issueForLicense({ issuer: '' })).toBeUndefined();
  });

  it('refuses half an expiry, naming the missing half', () => {
    expect(issueForLicense({ expiresYear: null })).toEqual({
      field: ['expiresYear'],
      message: 'An expiry date needs both a month and a year.',
    });
  });

  it('refuses an expiry before the issue', () => {
    expect(issueForLicense({ expiresMonth: 4, expiresYear: 2023 })).toEqual({
      field: ['expiresMonth'],
      message: 'The expiry date is before the issue date.',
    });
  });

  it('refuses a licence with no name', () => {
    expect(issueForLicense({ name: '   ' })?.field).toEqual(['name']);
  });

  it('refuses a credential URL a browser should not follow', () => {
    expect(
      issueForLicense({ credentialUrl: 'javascript:alert(1)' })?.field,
    ).toEqual(['credentialUrl']);
  });

  it('reads a missing expiry as no expiry', () => {
    const {
      expiresMonth: _month,
      expiresYear: _year,
      ...withoutExpiry
    } = A_LICENSE;
    const result = licenseSchema.safeParse(withoutExpiry);

    expect(result.success && result.data).toMatchObject({
      expiresMonth: null,
      expiresYear: null,
    });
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
        languages: [],
        skills: [],
        education: [],
        experience: [],
        licenses: [],
      }).success,
    ).toBe(true);
  });

  it('trims what it stores, the long fields included', () => {
    const parsed = profileSchema.parse({
      ...A_PROFILE,
      name: '  Marko Petrović  ',
      skills: [' React '],
      summary: '  Six years of experience.\n',
      languages: [{ name: '  Serbian  ', level: 'native' }],
      experience: [{ ...A_JOB, description: '  Built a dashboard.  ' }],
    });

    expect(parsed.name).toBe('Marko Petrović');
    expect(parsed.skills).toEqual(['React']);
    expect(parsed.summary).toBe('Six years of experience.');
    expect(parsed.languages[0].name).toBe('Serbian');
    expect(parsed.experience[0].description).toBe('Built a dashboard.');
  });

  it.each([['https://linkedin.com/in/marko'], ['linkedin.com/in/marko'], ['']])(
    'accepts %s as a link',
    (linkedin) => {
      expect(profileSchema.safeParse({ ...A_PROFILE, linkedin }).success).toBe(
        true,
      );
    },
  );

  it.each([['javascript:alert(1)'], ['data:text/html,<script></script>']])(
    'refuses %s as a link',
    (linkedin) => {
      expect(profileSchema.safeParse({ ...A_PROFILE, linkedin }).success).toBe(
        false,
      );
    },
  );

  it.each([
    [{ name: 'M' }],
    [{ skills: Array.from({ length: 51 }, () => 'React') }],
    [{ skills: [''] }],
    [{ summary: 'x'.repeat(2001) }],
    [{ experience: Array.from({ length: 21 }, () => A_JOB) }],
    [{ education: Array.from({ length: 11 }, () => A_SCHOOL) }],
    [{ languages: Array.from({ length: 21 }, () => A_LANGUAGE) }],
    [{ languages: [{ name: 'Klingon', level: 'fluent' }] }],
    [{ languages: [{ name: '', level: 'native' }] }],
    [{ licenses: Array.from({ length: 21 }, () => A_LICENSE) }],
    [{ licenses: [{ ...A_LICENSE, name: '   ' }] }],
    [{ licenses: [{ ...A_LICENSE, credentialUrl: 'javascript:alert(1)' }] }],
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
