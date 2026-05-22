import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Venue } from './Venue';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

@Entity('timeslots')
export class Timeslot {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  venueId!: number;

  @ManyToOne(() => Venue, (v) => v.timeslots, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'venueId' })
  venue!: Venue;

  @Column({ type: 'varchar', length: 3 })
  dayOfWeek!: DayOfWeek; // 'Mon' | 'Tue' | ...

  @Column({ type: 'varchar', length: 5 })
  startTime!: string; // '09:00'

  @Column({ type: 'varchar', length: 5 })
  endTime!: string; // '11:00'

  @Column({ default: false })
  isBlocked!: boolean; // vendor can block this slot to prevent bookings
}
