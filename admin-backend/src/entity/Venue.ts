import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './User';
import { Timeslot } from './Timeslot';
import { Booking } from './Booking';

@Entity('venues')
export class Venue {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 200 })
  name!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ length: 300 })
  address!: string;

  @Column()
  capacity!: number;

  @Column({ type: 'varchar', nullable: true, length: 500 })
  imageUrl!: string | null;

  @Column({ default: false })
  isFeatured!: boolean;

  // Stored as comma-separated string e.g. "tennis,dinner,wedding"
  // Parsed into string[] in the API response layer
  @Column({ type: 'varchar', length: 500, nullable: true })
  keywords!: string | null;

  @Column()
  vendorId!: number;

  @Column({ type: 'int', default: 0 })
  discountPercent!: number;

  @ManyToOne(() => User, (u) => u.venues)
  @JoinColumn({ name: 'vendorId' })
  vendor!: User;

  @OneToMany(() => Timeslot, (t) => t.venue)
  timeslots!: Timeslot[];

  @OneToMany(() => Booking, (b) => b.venue)
  bookings!: Booking[];
}
