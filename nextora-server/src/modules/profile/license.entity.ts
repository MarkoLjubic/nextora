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
 * One licence or certification. `profile_id` holds a user id and `position`
 * keeps the order, for the same reasons the other lists on the profile do.
 *
 * The issue date is required and the expiry is not: a licence with no expiry is
 * one that does not expire, which needs no second column to say so — unlike a
 * job, where `is_current` has to distinguish "still there" from "end date not
 * filled in". Which halves may be absent is the request schema's to answer, not
 * a constraint's.
 *
 * `credential_id` and `credential_url` are what makes a claim checkable by
 * whoever reads the profile. Both default to '', since plenty of certificates
 * come with neither.
 */
@Entity('licenses')
@Index('licenses_profile_id_position_idx', ['profileId', 'position'], {
  unique: true,
})
export class LicenseEntity {
  @PrimaryColumn({ type: 'uuid', name: 'id', default: () => 'uuidv7()' })
  id: string;

  @Column({ type: 'uuid', name: 'profile_id' })
  profileId: string;

  @ManyToOne(() => ProfileEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'profile_id' })
  profile: ProfileEntity;

  @Column({ type: 'integer', name: 'position' })
  position: number;

  @Column({ type: 'text', name: 'name' })
  name: string;

  @Column({ type: 'text', name: 'issuer', default: '' })
  issuer: string;

  @Column({ type: 'integer', name: 'issued_month' })
  issuedMonth: number;

  @Column({ type: 'integer', name: 'issued_year' })
  issuedYear: number;

  @Column({ type: 'integer', name: 'expires_month', nullable: true })
  expiresMonth: number | null;

  @Column({ type: 'integer', name: 'expires_year', nullable: true })
  expiresYear: number | null;

  @Column({ type: 'text', name: 'credential_id', default: '' })
  credentialId: string;

  @Column({ type: 'text', name: 'credential_url', default: '' })
  credentialUrl: string;
}
