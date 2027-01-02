import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UsersRepository } from '../users/users.repository.js';
import { EducationEntity } from './education.entity.js';
import { ProfileEntity } from './profile.entity.js';
import type { Education, Profile, WorkExperience } from './profile.js';
import type { ProfileDto } from './profile.schemas.js';
import { WorkExperienceEntity } from './work-experience.entity.js';

/** What these tables hold: the document minus the fields that live on the user. */
export type StoredProfile = Omit<Profile, 'name' | 'email'>;

@Injectable()
export class ProfileRepository {
  constructor(
    @InjectRepository(ProfileEntity)
    private readonly profiles: Repository<ProfileEntity>,
    @InjectRepository(WorkExperienceEntity)
    private readonly experience: Repository<WorkExperienceEntity>,
    @InjectRepository(EducationEntity)
    private readonly education: Repository<EducationEntity>,
    private readonly users: UsersRepository,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Replaces the whole document, which is what the screen's single save button
   * means. One transaction covers the profile row, the jobs and the user's
   * name: a failure between them would otherwise leave the name saved and the
   * rest of the profile not, or clear the jobs without writing the new ones.
   *
   * The list rows are deleted and re-inserted rather than matched up, so each
   * save gives them fresh ids. Nothing outside refers to a single job or school
   * yet; a CV that cites one would change that.
   */
  async save(userId: string, input: ProfileDto): Promise<void> {
    const { name, education, experience, ...profile } = input;

    await this.dataSource.transaction(async (manager) => {
      // The name lives on the user, so UsersRepository writes it — with this
      // transaction's manager, so it commits or fails with the rest of the save.
      await this.users.updateName(userId, name, manager);
      await manager.upsert(ProfileEntity, { userId, ...profile }, ['userId']);

      await manager.delete(WorkExperienceEntity, { profileId: userId });
      if (experience.length) {
        await manager.insert(
          WorkExperienceEntity,
          experience.map((job, position) => ({
            ...job,
            profileId: userId,
            position,
          })),
        );
      }

      await manager.delete(EducationEntity, { profileId: userId });
      if (education.length) {
        await manager.insert(
          EducationEntity,
          education.map((school, position) => ({
            ...school,
            profileId: userId,
            position,
          })),
        );
      }
    });
  }

  /** Null when the account has never saved a profile. */
  async find(userId: string): Promise<StoredProfile | null> {
    const profile = await this.profiles.findOneBy({ userId });
    if (!profile) {
      return null;
    }

    const [jobs, schools] = await Promise.all([
      this.experience.find({
        where: { profileId: userId },
        order: { position: 'ASC' },
      }),
      this.education.find({
        where: { profileId: userId },
        order: { position: 'ASC' },
      }),
    ]);

    return {
      title: profile.title,
      phone: profile.phone,
      city: profile.city,
      linkedin: profile.linkedin,
      summary: profile.summary,
      languages: profile.languages,
      skills: profile.skills,
      education: schools.map(toEducation),
      experience: jobs.map(toWorkExperience),
    };
  }
}

const toEducation = ({
  school,
  degree,
  fromMonth,
  fromYear,
  toMonth,
  toYear,
}: EducationEntity): Education => ({
  school,
  degree,
  fromMonth,
  fromYear,
  toMonth,
  toYear,
});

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
