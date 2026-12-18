import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, Put } from '@nestjs/common';
import type { User } from '../users/user.js';
import type { Profile } from './profile.js';
import { profileSchema, type ProfileDto } from './profile.schemas.js';
import { ProfileService } from './profile.service.js';

/** Guarded by the module's global guard: a profile belongs to one account. */
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  get(@CurrentUser() user: User): Promise<Profile> {
    return this.profileService.get(user);
  }

  /** Answers with what was stored, so the client sees the trimmed values. */
  @Put()
  save(
    @CurrentUser() user: User,
    @Body({ schema: profileSchema }) body: ProfileDto,
  ): Promise<Profile> {
    return this.profileService.save(user, body);
  }
}
