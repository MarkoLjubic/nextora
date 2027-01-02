import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { ProfileEntity } from './profile.entity.js';

/**
 * One job on the profile. `profile_id` holds a user id: a profile is keyed by
 * the user it belongs to, so the foreign key points at `profiles.user_id`.
 *
 * `position` keeps the order the screen shows, which a list read back without
 * it would not: Postgres returns rows in no order of its own, and the CV
 * generator reads the newest job first. It is unique per profile, so the order
 * stays a total one however the rows were written.
 *
 * Whether `is_current` may come with an end date, and whether the end precedes
 * the start, is checked by the request schema rather than by a constraint: a
 * violated constraint would surface as a 500 from the driver where the schema
 * answers 400 and says which field is wrong.
 */
@Entity('work_experience')
@Index('work_experience_profile_id_position_idx', ['profileId', 'position'], {
  unique: true,
})
export class WorkExperienceEntity {
  @PrimaryColumn({ type: 'uuid', name: 'id', default: () => 'uuidv7()' })
  id: string;

  @Column({ type: 'uuid', name: 'profile_id' })
  profileId: string;

  @ManyToOne(() => ProfileEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'profile_id' })
  profile: ProfileEntity;

  @Column({ type: 'integer', name: 'position' })
  position: number;

  @Column({ type: 'text', name: 'role' })
  role: string;

  @Column({ type: 'text', name: 'company' })
  company: string;

  @Column({ type: 'integer', name: 'from_month' })
  fromMonth: number;

  @Column({ type: 'integer', name: 'from_year' })
  fromYear: number;

  @Column({ type: 'integer', name: 'to_month', nullable: true })
  toMonth: number | null;

  @Column({ type: 'integer', name: 'to_year', nullable: true })
  toYear: number | null;

  @Column({ type: 'boolean', name: 'is_current', default: false })
  isCurrent: boolean;

  @Column({ type: 'text', name: 'description', default: '' })
  description: string;
}
