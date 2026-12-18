import { CurrentUser } from '@nestjs/authentication';
import { Controller, Get } from '@nestjs/common';
import type { User } from '../users/user.js';
import type { Profile } from './profile.js';
import { ProfileService } from './profile.service.js';

/** Guarded by the module's global guard: a profile belongs to one account. */
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  get(@CurrentUser() user: User): Promise<Profile> {
    return this.profileService.get(user);
  }
}
