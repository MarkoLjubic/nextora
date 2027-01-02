import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UsersRepository } from '../users/users.repository.js';
import { EducationEntity } from './education.entity.js';
import { LicenseEntity } from './license.entity.js';
import { ProfileLanguageEntity } from './profile-language.entity.js';
import { ProfileEntity } from './profile.entity.js';
import type {
  Education,
  LanguageLevel,
  License,
  Profile,
  ProfileLanguage,
  WorkExperience,
} from './profile.js';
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
    @InjectRepository(ProfileLanguageEntity)
    private readonly languages: Repository<ProfileLanguageEntity>,
    @InjectRepository(LicenseEntity)
    private readonly licenses: Repository<LicenseEntity>,
    private readonly users: UsersRepository,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Replaces the whole document, which is what the screen's single save button
   * means. One transaction covers the profile row, every list on it and the
   * user's name: a failure between them would otherwise leave the name saved
   * and the rest of the profile not, or clear a list without writing it back.
   *
   * The list rows are deleted and re-inserted rather than matched up, so each
   * save gives them fresh ids. Nothing outside refers to a single job or school
   * yet; a CV that cites one would change that.
   */
  async save(userId: string, input: ProfileDto): Promise<void> {
    const { name, education, experience, languages, licenses, ...profile } =
      input;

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

      await manager.delete(ProfileLanguageEntity, { profileId: userId });
      if (languages.length) {
        await manager.insert(
          ProfileLanguageEntity,
          languages.map((language, position) => ({
            ...language,
            profileId: userId,
            position,
          })),
        );
      }

      await manager.delete(LicenseEntity, { profileId: userId });
      if (licenses.length) {
        await manager.insert(
          LicenseEntity,
          licenses.map((license, position) => ({
            ...license,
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

    const [jobs, schools, languages, licenses] = await Promise.all([
      this.experience.find({
        where: { profileId: userId },
        order: { position: 'ASC' },
      }),
      this.education.find({
        where: { profileId: userId },
        order: { position: 'ASC' },
      }),
      this.languages.find({
        where: { profileId: userId },
        order: { position: 'ASC' },
      }),
      this.licenses.find({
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
      languages: languages.map(toProfileLanguage),
      skills: profile.skills,
      education: schools.map(toEducation),
      experience: jobs.map(toWorkExperience),
      licenses: licenses.map(toLicense),
    };
  }
}

/**
 * The column is text, so the level widens to `string` on the way out. Every row
 * was written through `profileLanguageSchema`, which admits only the seven
 * values, so the cast restores what the write already guaranteed rather than
 * asserting something new.
 */
const toProfileLanguage = ({
  name,
  level,
}: ProfileLanguageEntity): ProfileLanguage => ({
  name,
  level: level as LanguageLevel,
});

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

const toLicense = ({
  name,
  issuer,
  issuedMonth,
  issuedYear,
  expiresMonth,
  expiresYear,
  credentialId,
  credentialUrl,
}: LicenseEntity): License => ({
  name,
  issuer,
  issuedMonth,
  issuedYear,
  expiresMonth,
  expiresYear,
  credentialId,
  credentialUrl,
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
