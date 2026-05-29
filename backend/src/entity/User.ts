import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Venue } from './Venue';
import { Booking } from './Booking';
import { HirerProfile } from './HirerProfile';

export type UserRole = 'hirer' | 'vendor';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true, length: 255 })
  email!: string;

  @Column({ length: 255 })
  password!: string; // bcrypt hash — never store plain text

  @Column({ length: 100 })
  username!: string;

  @Column({ type: 'varchar', length: 10 })
  role!: UserRole;

  @Column({ type: 'varchar', nullable: true, length: 500 })
  avatarUrl!: string | null; // uifaces.co URL stored as string (PG requirement)

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => Venue, (v) => v.vendor)
  venues!: Venue[];

  @OneToMany(() => Booking, (b) => b.hirer)
  bookings!: Booking[];

  @OneToOne(() => HirerProfile, (h) => h.hirer)
  hirerProfile!: HirerProfile;
}
