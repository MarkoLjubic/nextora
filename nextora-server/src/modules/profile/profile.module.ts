import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { EducationEntity } from './education.entity.js';
import { LicenseEntity } from './license.entity.js';
import { ProfileLanguageEntity } from './profile-language.entity.js';
import { ProfileController } from './profile.controller.js';
import { ProfileEntity } from './profile.entity.js';
import { ProfileRepository } from './profile.repository.js';
import { ProfileService } from './profile.service.js';
import { WorkExperienceEntity } from './work-experience.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProfileEntity,
      WorkExperienceEntity,
      EducationEntity,
      ProfileLanguageEntity,
      LicenseEntity,
    ]),
    UsersModule,
  ],
  controllers: [ProfileController],
  providers: [ProfileRepository, ProfileService],
})
export class ProfileModule {}
