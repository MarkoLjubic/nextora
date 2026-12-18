import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileEntity, WorkExperienceEntity } from './profile.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProfileEntity, WorkExperienceEntity])],
})
export class ProfileModule {}
