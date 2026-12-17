import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from '../users/user.entity.js';

/**
 * The profile is our own content, so unlike the authentication tables it does
 * carry a foreign key: a profile without its user is nothing but garbage.
 *
 * Every text column defaults to '' rather than NULL, so a profile that has only
 * been half filled in reads as empty strings instead of a mix of both.
 */
@Entity('profiles')
export class ProfileEntity {
  @PrimaryColumn({ type: 'uuid', name: 'user_id' })
  userId: string;

  @OneToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ type: 'text', default: '' })
  title: string;

  @Column({ type: 'text', default: '' })
  phone: string;

  @Column({ type: 'text', default: '' })
  city: string;

  @Column({ type: 'text', default: '' })
  linkedin: string;

  @Column({ type: 'text', default: '' })
  summary: string;

  @Column({ type: 'text', default: '' })
  languages: string;

  @Column({ type: 'text', default: '' })
  school: string;

  @Column({ type: 'text', default: '' })
  degree: string;

  /** Short labels the generator matches against a posting, in the order shown. */
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  skills: string[];

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
