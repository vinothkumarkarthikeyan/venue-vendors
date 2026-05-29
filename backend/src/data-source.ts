import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from './entity/User';
import { Venue } from './entity/Venue';
import { Timeslot } from './entity/Timeslot';
import { Booking } from './entity/Booking';
import { HirerProfile } from './entity/HirerProfile';
import * as dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mssql',
  host: process.env.DB_HOST,
  port: 1433,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  synchronize: true, // set to false before Render deployment — use migrations instead
  logging: false,
  entities: [User, Venue, Timeslot, Booking, HirerProfile],
  options: {
    encrypt: true,
    trustServerCertificate: true, // AWS RDS uses self-signed cert locally; Render handles this fine
  },
});
