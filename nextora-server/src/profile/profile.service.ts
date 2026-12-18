import { Injectable } from '@nestjs/common';
import type { User } from '../users/user.js';
import type { Profile } from './profile.js';
import type { ProfileDto } from './profile.schemas.js';
import { ProfileRepository, type StoredProfile } from './profile.repository.js';

/** An account that has never saved: a form to fill in, not an error. */
const EMPTY: StoredProfile = {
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
};

@Injectable()
export class ProfileService {
  constructor(private readonly profiles: ProfileRepository) {}

  /**
   * The name and the address come from the user the guard loaded for this
   * request, not from a second query: SessionAuth.validate() reads the user on
   * every authenticated request anyway.
   */
  async get(user: User): Promise<Profile> {
    const stored = (await this.profiles.find(user.id)) ?? EMPTY;

    return { name: user.name, email: user.email, ...stored };
  }

  async save(user: User, input: ProfileDto): Promise<Profile> {
    await this.profiles.save(user.id, input);

    return this.get({ ...user, name: input.name });
  }
}
