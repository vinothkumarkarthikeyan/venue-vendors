import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './User';

@Entity('hirer_profiles')
export class HirerProfile {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  hirerId!: number;

  @OneToOne(() => User, (u) => u.hirerProfile)
  @JoinColumn({ name: 'hirerId' })
  hirer!: User;

  // Average star rating given by vendors (0–5)
  @Column({ type: 'float', default: 0 })
  starsReceived!: number;

  // Completeness score based on document uploads (0–100)
  @Column({ type: 'float', default: 0 })
  complianceScore!: number;
}
