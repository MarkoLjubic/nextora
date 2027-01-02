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
  /** Free text, as the design has it: 'Serbian (native), English (C1)'. */
  languages: string;
  skills: string[];
  education: Education[];
  experience: WorkExperience[];
}
