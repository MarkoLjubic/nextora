import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfileEntity, WorkExperienceEntity } from './profile.entity.js';
import type { Profile, WorkExperience } from './profile.js';

/** What these tables hold: the document minus the fields that live on the user. */
export type StoredProfile = Omit<Profile, 'name' | 'email'>;

@Injectable()
export class ProfileRepository {
  constructor(
    @InjectRepository(ProfileEntity)
    private readonly profiles: Repository<ProfileEntity>,
    @InjectRepository(WorkExperienceEntity)
    private readonly experience: Repository<WorkExperienceEntity>,
  ) {}

  /** Null when the account has never saved a profile. */
  async find(userId: string): Promise<StoredProfile | null> {
    const profile = await this.profiles.findOneBy({ userId });
    if (!profile) {
      return null;
    }

    const jobs = await this.experience.find({
      where: { profileId: userId },
      order: { position: 'ASC' },
    });

    return {
      title: profile.title,
      phone: profile.phone,
      city: profile.city,
      linkedin: profile.linkedin,
      summary: profile.summary,
      languages: profile.languages,
      school: profile.school,
      degree: profile.degree,
      skills: profile.skills,
      experience: jobs.map(toWorkExperience),
    };
  }
}

const toWorkExperience = ({
  role,
  company,
  fromMonth,
  fromYear,
  toMonth,
  toYear,
  isCurrent,
  description,
}: WorkExperienceEntity): WorkExperience => ({
  role,
  company,
  fromMonth,
  fromYear,
  toMonth,
  toYear,
  isCurrent,
  description,
});
