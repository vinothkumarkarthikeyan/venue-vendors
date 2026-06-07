import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();

import { AppDataSource } from './data-source';
import { User } from './entity/User';
import { Venue } from './entity/Venue';
import { Timeslot } from './entity/Timeslot';
import { HirerProfile } from './entity/HirerProfile';
import { Booking } from './entity/Booking';
import * as bcrypt from 'bcrypt';

const DAYS: Array<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'> = [
  'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun',
];

const TIME_SLOTS = [
  { startTime: '09:00', endTime: '11:00' },
  { startTime: '11:00', endTime: '13:00' },
  { startTime: '13:00', endTime: '15:00' },
  { startTime: '15:00', endTime: '17:00' },
  { startTime: '17:00', endTime: '19:00' },
  { startTime: '19:00', endTime: '21:00' },
];

async function seed() {
  await AppDataSource.initialize();

  const userRepo = AppDataSource.getRepository(User);
  const venueRepo = AppDataSource.getRepository(Venue);
  const timeslotRepo = AppDataSource.getRepository(Timeslot);
  const profileRepo = AppDataSource.getRepository(HirerProfile);


  const hashedVendorPw = await bcrypt.hash('Vendor@2024!', 12);
  const hashedHirerPw = await bcrypt.hash('Hirer@2024!', 12);

  console.log("Clearing existing data...");
  const bookingRepo = AppDataSource.getRepository(Booking);
  await AppDataSource.query('DELETE FROM bookings');
  await AppDataSource.query('DELETE FROM timeslots');
  await AppDataSource.query('DELETE FROM hirer_profiles');
  await AppDataSource.query('DELETE FROM venues');
  await AppDataSource.query('DELETE FROM users');
  console.log("Existing data cleared.");

  // 3 Vendors
  const vendor1 = userRepo.create({ email: 'vendor1@vv.com', password: hashedVendorPw, username: 'SkylineEvents', role: 'vendor' });
  const vendor2 = userRepo.create({ email: 'vendor2@vv.com', password: hashedVendorPw, username: 'UrbanSpaces', role: 'vendor' });
  const vendor3 = userRepo.create({ email: 'vendor3@vv.com', password: hashedVendorPw, username: 'MelbourneVenues', role: 'vendor' });

  await userRepo.save([vendor1, vendor2, vendor3]);

  // 3 Hirers
  const hirer1 = userRepo.create({ email: 'hirer1@vv.com', password: hashedHirerPw, username: 'SnehaGupta' });
  hirer1.role = 'hirer';
  const hirer2 = userRepo.create({ email: 'hirer2@vv.com', password: hashedHirerPw, username: 'JamesPark' });
  hirer2.role = 'hirer';
  const hirer3 = userRepo.create({ email: 'hirer3@vv.com', password: hashedHirerPw, username: 'AmeliaFord' });
  hirer3.role = 'hirer';

  await userRepo.save([hirer1, hirer2, hirer3]);

  // HirerProfiles
  await profileRepo.save([
    profileRepo.create({ hirerId: hirer1.id, starsReceived: 4.5, complianceScore: 85 }),
    profileRepo.create({ hirerId: hirer2.id, starsReceived: 3.8, complianceScore: 60 }),
    profileRepo.create({ hirerId: hirer3.id, starsReceived: 5.0, complianceScore: 100 }),
  ]);


  // 3 venues per vendor (9 total)
  const venueData = [
    // Vendor 1
    { name: 'Skyline Rooftop Lounge', description: 'Stunning rooftop venue in the heart of Melbourne CBD with panoramic city views. Perfect for cocktail events and weddings.', address: '1 Collins Street, Melbourne VIC 3000', capacity: 120, imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800', keywords: 'wedding,dinner,birthday', vendorId: vendor1.id },
    { name: 'The Glass Pavilion', description: 'Modern glass structure surrounded by lush gardens. Ideal for classical music performances and elegant dinners.', address: '45 St Kilda Road, Melbourne VIC 3004', capacity: 80, imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800', keywords: 'classical music,dinner,wedding', vendorId: vendor1.id },
    { name: 'Federation Ballroom', description: 'Grand heritage ballroom with chandeliers and parquet floors. Hosts major corporate and social events.', address: '120 Flinders Street, Melbourne VIC 3000', capacity: 300, imageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800', keywords: 'birthday,wedding,dinner', vendorId: vendor1.id },
    // Vendor 2
    { name: 'Urban Warehouse Studio', description: 'Industrial-style warehouse converted into a versatile event space. Great for rock concerts and creative launches.', address: '78 Smith Street, Collingwood VIC 3066', capacity: 500, imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800', keywords: 'rock concert,birthday', vendorId: vendor2.id },
    { name: 'The Brunswick Courtyard', description: 'Charming inner-city courtyard with exposed brick walls. Popular for tennis club gatherings and birthday parties.', address: '22 Sydney Road, Brunswick VIC 3056', capacity: 60, imageUrl: 'https://images.unsplash.com/photo-1551958219-acbc595e5e4e?w=800', keywords: 'tennis,birthday,dinner', vendorId: vendor2.id },
    { name: 'Fitzroy Community Hall', description: 'Multi-purpose community hall suitable for all types of events from intimate dinners to lively birthday celebrations.', address: '5 Johnston Street, Fitzroy VIC 3065', capacity: 150, imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', keywords: 'birthday,dinner,wedding', vendorId: vendor2.id },
    // Vendor 3
    { name: 'South Yarra Terrace', description: 'Elegant terrace venue with curated gardens and outdoor dining areas. Perfect for daytime weddings and upscale dinners.', address: '88 Toorak Road, South Yarra VIC 3141', capacity: 100, imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800', keywords: 'wedding,dinner,classical music', vendorId: vendor3.id },
    { name: 'Docklands Arena', description: 'Waterfront event arena with views of the bay. Hosts large-scale concerts, tennis exhibitions and corporate expos.', address: '10 Waterfront City, Docklands VIC 3008', capacity: 1000, imageUrl: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800', keywords: 'rock concert,tennis,birthday', vendorId: vendor3.id },
    { name: 'Carlton Gardens Pavilion', description: 'Heritage-listed pavilion set within UNESCO-listed gardens. Ideal for cultural events and classical music concerts.', address: '2 Carlton Gardens Drive, Carlton VIC 3053', capacity: 200, imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800', keywords: 'classical music,wedding,dinner', vendorId: vendor3.id },
  ];

  const venues = venueRepo.create(venueData);
  await venueRepo.save(venues);


  const timeslots: Partial<Timeslot>[] = [];
  for (const venue of venues) {
    for (const day of DAYS) {
      for (const slot of TIME_SLOTS) {
        timeslots.push({ venueId: venue.id, dayOfWeek: day, startTime: slot.startTime, endTime: slot.endTime, isBlocked: false });
      }
    }
  }

  // Insert in batches to avoid timeout
  for (let i = 0; i < timeslots.length; i += 100) {
    await timeslotRepo.save(timeslotRepo.create(timeslots.slice(i, i + 100) as Timeslot[]));
  }


  // Seed bookings so DI charts & HD reports have data on first run
  const sampleTimeslots = await timeslotRepo.find({ take: 50, order: { id: 'ASC' } });

  const bookingData: Array<{ hirerId: number; venueId: number; timeslotId: number; status: 'accepted' | 'pending' | 'rejected' }> = [
    // Hirer 1 (SnehaGupta) — most active: 4 accepted + 1 pending + 1 rejected
    { hirerId: hirer1.id, venueId: venues[0].id, timeslotId: sampleTimeslots[0].id, status: 'accepted' },
    { hirerId: hirer1.id, venueId: venues[0].id, timeslotId: sampleTimeslots[1].id, status: 'accepted' },
    { hirerId: hirer1.id, venueId: venues[1].id, timeslotId: sampleTimeslots[7].id, status: 'accepted' },
    { hirerId: hirer1.id, venueId: venues[3].id, timeslotId: sampleTimeslots[21].id, status: 'accepted' },
    { hirerId: hirer1.id, venueId: venues[5].id, timeslotId: sampleTimeslots[35].id, status: 'pending' },
    { hirerId: hirer1.id, venueId: venues[7].id, timeslotId: sampleTimeslots[42].id, status: 'rejected' },
    // Hirer 2 (JamesPark) — 2 accepted + 1 pending + 1 rejected
    { hirerId: hirer2.id, venueId: venues[0].id, timeslotId: sampleTimeslots[2].id, status: 'accepted' },
    { hirerId: hirer2.id, venueId: venues[2].id, timeslotId: sampleTimeslots[14].id, status: 'accepted' },
    { hirerId: hirer2.id, venueId: venues[4].id, timeslotId: sampleTimeslots[28].id, status: 'pending' },
    { hirerId: hirer2.id, venueId: venues[6].id, timeslotId: sampleTimeslots[36].id, status: 'rejected' },
    // Hirer 3 (AmeliaFord) — 3 accepted, 100% success rate
    { hirerId: hirer3.id, venueId: venues[1].id, timeslotId: sampleTimeslots[8].id, status: 'accepted' },
    { hirerId: hirer3.id, venueId: venues[3].id, timeslotId: sampleTimeslots[22].id, status: 'accepted' },
    { hirerId: hirer3.id, venueId: venues[8].id, timeslotId: sampleTimeslots[49].id, status: 'accepted' },
    // Extra bookings to make venues[0] the clear #1 most popular
    { hirerId: hirer3.id, venueId: venues[0].id, timeslotId: sampleTimeslots[3].id, status: 'accepted' },
    { hirerId: hirer2.id, venueId: venues[0].id, timeslotId: sampleTimeslots[4].id, status: 'accepted' },
  ];

  for (const bd of bookingData) {
    await bookingRepo.save(bookingRepo.create(bd));
  }

  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
