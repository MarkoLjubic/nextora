/** One job the candidate has held. The CV generator rewrites these per posting. */
export interface WorkExperience {
  role: string;
  company: string;
  /** 1-12. */
  fromMonth: number;
  fromYear: number;
  /** Null while the job is the current one. */
  toMonth: number | null;
  toYear: number | null;
  isCurrent: boolean;
  description: string;
}

/**
 * One school the candidate attended. Every date is optional and is stored as
 * two halves: the design asks for an undated entry, so a school with four nulls
 * is the ordinary case rather than a half-filled one.
 */
export interface Education {
  school: string;
  degree: string;
  /** 1-12, or null alongside its year. */
  fromMonth: number | null;
  fromYear: number | null;
  toMonth: number | null;
  toYear: number | null;
}

/**
 * CEFR, plus 'native' for a mother tongue, which CEFR has no band for. This is
 * the vocabulary Europass and the CV importers that read it already speak,
 * which is the whole reason the field stopped being free text.
 */
export const LANGUAGE_LEVELS = [
  'native',
  'C2',
  'C1',
  'B2',
  'B1',
  'A2',
  'A1',
] as const;
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];

/** One language the candidate speaks. */
export interface ProfileLanguage {
  name: string;
  level: LanguageLevel;
}

/**
 * One licence or certification. An absent expiry is a licence that does not
 * expire, rather than one whose end date was left out — which is why there is
 * no flag beside it, as there is on a job.
 */
export interface License {
  name: string;
  issuer: string;
  issuedMonth: number;
  issuedYear: number;
  expiresMonth: number | null;
  expiresYear: number | null;
  /** What a reader checks the claim by; either may be empty. */
  credentialId: string;
  credentialUrl: string;
}

/**
 * Everything the profile screen edits, as one document: the screen has a single
 * save button, and the API follows it.
 *
 * `name` and `email` live on the user, not on the profile row. The address is
 * read-only here: it is what the account signs in with.
 */
export interface Profile {
  name: string;
  email: string;
  title: string;
  phone: string;
  city: string;
  linkedin: string;
  summary: string;
  languages: ProfileLanguage[];
  skills: string[];
  education: Education[];
  experience: WorkExperience[];
  licenses: License[];
}
