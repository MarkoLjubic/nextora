import { Injectable } from '@nestjs/common';
import type { User } from '../users/user.js';
import type { Profile } from './profile.js';
import type { ProfileDto } from './profile.schemas.js';
import { ProfileRepository, type StoredProfile } from './profile.repository.js';

/**
 * An account that has never saved: a form to fill in, not an error. Built per
 * call rather than shared, so nothing that edits a response can reach back into
 * what the next request reads.
 */
const emptyProfile = (): StoredProfile => ({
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
});

@Injectable()
export class ProfileService {
  constructor(private readonly profiles: ProfileRepository) {}

  /**
   * The name and the address come from the user the guard loaded for this
   * request, not from a second query: SessionAuth.validate() reads the user on
   * every authenticated request anyway.
   */
  get(user: User): Promise<Profile> {
    return this.read(user.id, user.name, user.email);
  }

  /**
   * Answers with what the tables now hold rather than with the parsed input, so
   * the client sees the document as the next GET will read it. The name is the
   * one just written, which the request's user predates.
   */
  async save(user: User, input: ProfileDto): Promise<Profile> {
    await this.profiles.save(user.id, input);

    return this.read(user.id, input.name, user.email);
  }

  private async read(
    userId: string,
    name: string,
    email: string,
  ): Promise<Profile> {
    const stored = (await this.profiles.find(userId)) ?? emptyProfile();

    return { name, email, ...stored };
  }
}
