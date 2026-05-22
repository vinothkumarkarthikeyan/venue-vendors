import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from './User';
import { Venue } from './Venue';
import { Timeslot } from './Timeslot';

export type BookingStatus = 'pending' | 'accepted' | 'rejected';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  hirerId!: number;

  @ManyToOne(() => User, (u) => u.bookings)
  @JoinColumn({ name: 'hirerId' })
  hirer!: User;

  @Column()
  venueId!: number;

  @ManyToOne(() => Venue, (v) => v.bookings)
  @JoinColumn({ name: 'venueId' })
  venue!: Venue;

  @Column()
  timeslotId!: number;

  @ManyToOne(() => Timeslot)
  @JoinColumn({ name: 'timeslotId' })
  timeslot!: Timeslot;

  @Column({ type: 'varchar', length: 10, default: 'pending' })
  status!: BookingStatus;

  @CreateDateColumn()
  createdAt!: Date;
}
