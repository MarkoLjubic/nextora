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
 * One school on the profile. `profile_id` holds a user id, for the same reason
 * WorkExperienceEntity's does: a profile is keyed by the user it belongs to, so
 * the foreign key points at `profiles.user_id`.
 *
 * `position` keeps the order the screen shows, unique per profile, exactly as
 * work experience does — Postgres returns rows in no order of its own.
 *
 * Both dates are nullable and both halves of each are separate columns. The
 * design asks for one undated entry, so a row with four nulls is the ordinary
 * case rather than an unfinished one; the columns are here because every CV
 * format a profile might be read into has somewhere to put them. Which
 * combinations are allowed is the request schema's to answer, not a
 * constraint's: a violated constraint surfaces as a 500 from the driver where
 * the schema answers 400 and says which field is wrong.
 */
@Entity('education')
@Index('education_profile_id_position_idx', ['profileId', 'position'], {
  unique: true,
})
export class EducationEntity {
  @PrimaryColumn({ type: 'uuid', name: 'id', default: () => 'uuidv7()' })
  id: string;

  @Column({ type: 'uuid', name: 'profile_id' })
  profileId: string;

  @ManyToOne(() => ProfileEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'profile_id' })
  profile: ProfileEntity;

  @Column({ type: 'integer', name: 'position' })
  position: number;

  @Column({ type: 'text', name: 'school', default: '' })
  school: string;

  @Column({ type: 'text', name: 'degree', default: '' })
  degree: string;

  @Column({ type: 'integer', name: 'from_month', nullable: true })
  fromMonth: number | null;

  @Column({ type: 'integer', name: 'from_year', nullable: true })
  fromYear: number | null;

  @Column({ type: 'integer', name: 'to_month', nullable: true })
  toMonth: number | null;

  @Column({ type: 'integer', name: 'to_year', nullable: true })
  toYear: number | null;
}
