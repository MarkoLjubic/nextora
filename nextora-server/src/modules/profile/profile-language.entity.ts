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
 * One language the candidate speaks, replacing the single free-text field the
 * design had: 'Serbian (native), English (C1)' is prose, and prose cannot be
 * filtered, matched against a posting or handed to another system.
 *
 * `level` is text rather than a Postgres enum, and which of the seven values it
 * may hold is the request schema's to say. A database enum would refuse a bad
 * value with a 500 from the driver; the schema answers 400 and names the field.
 * It is also the cheaper of the two to add a value to later.
 */
@Entity('profile_languages')
@Index('profile_languages_profile_id_position_idx', ['profileId', 'position'], {
  unique: true,
})
export class ProfileLanguageEntity {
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

  /** CEFR, plus 'native': what Europass and every CV importer already speak. */
  @Column({ type: 'text', name: 'level' })
  level: string;
}
