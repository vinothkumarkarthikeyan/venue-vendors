import { Venue } from '../types';

export const SEED_VENUES: Venue[] = [
  // ── James Nguyen — vendor-001 ───────────────────────────────────────────────
  {
    id: 'venue-001',
    vendorId: 'vendor-001',
    name: 'Loft & Co Events Hall',
    location: 'South Yarra, VIC',
    capacity: 200,
    pricePerHour: 350,
    description:
      'A sleek, modern events hall nestled in the heart of South Yarra, ' +
      'featuring floor-to-ceiling windows and a fully equipped AV system. ' +
      'Ideal for corporate seminars, product launches, and professional conferences.',
    imageUrl:
      'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop',
    suitability: ['corporate', 'conference', 'seminar'],
    isAvailable: true,
    maintenancePeriods: [],
  },
  {
    id: 'venue-002',
    vendorId: 'vendor-001',
    name: 'Skyline Rooftop Terrace',
    location: 'Melbourne CBD, VIC',
    capacity: 100,
    pricePerHour: 600,
    description:
      'An open-air rooftop terrace perched above the Melbourne skyline, ' +
      'offering panoramic city views and a sophisticated atmosphere. ' +
      'Perfect for intimate weddings, cocktail parties, and milestone celebrations.',
    imageUrl:
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&auto=format&fit=crop',
    suitability: ['wedding', 'party', 'cocktail'],
    isAvailable: true,
    maintenancePeriods: [],
  },
  {
    id: 'venue-003',
    vendorId: 'vendor-001',
    name: 'The Warehouse Project',
    location: 'Fitzroy, VIC',
    capacity: 400,
    pricePerHour: 250,
    description:
      'A sprawling converted warehouse in creative Fitzroy, retaining its ' +
      'original exposed brick and timber beams for an authentic industrial feel. ' +
      'Versatile and spacious — a favourite for concerts, art exhibitions, and large-scale events.',
    imageUrl:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop',
    suitability: ['concert', 'exhibition', 'market'],
    isAvailable: true,
    maintenancePeriods: [],
  },

  // ── Sarah Kowalski — vendor-002 ─────────────────────────────────────────────
  {
    id: 'venue-004',
    vendorId: 'vendor-002',
    name: 'Botanical Gardens Pavilion',
    location: 'Royal Botanic Gardens, VIC',
    capacity: 150,
    pricePerHour: 450,
    description:
      'An elegant glass-and-iron pavilion set among the lush gardens of the ' +
      'Royal Botanic Gardens, offering a serene natural backdrop for any event. ' +
      'Popular for garden weddings, corporate away-days, and formal dining experiences.',
    imageUrl:
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&auto=format&fit=crop',
    suitability: ['wedding', 'corporate', 'dining'],
    isAvailable: true,
    maintenancePeriods: [],
  },
  {
    id: 'venue-005',
    vendorId: 'vendor-002',
    name: 'Federation Hall',
    location: 'Docklands, VIC',
    capacity: 500,
    pricePerHour: 800,
    description:
      'Melbourne\'s premier waterfront event hall, boasting dramatic harbour ' +
      'views and a grand ballroom capable of hosting up to 500 guests in style. ' +
      'The go-to venue for gala dinners, major conferences, and award ceremonies.',
    imageUrl:
      'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=800&auto=format&fit=crop',
    suitability: ['gala', 'conference', 'awards'],
    isAvailable: true,
    maintenancePeriods: [],
  },
  {
    id: 'venue-006',
    vendorId: 'vendor-002',
    name: 'Collingwood Makers Space',
    location: 'Collingwood, VIC',
    capacity: 80,
    pricePerHour: 150,
    description:
      'A relaxed and creative co-working space in vibrant Collingwood, ' +
      'equipped with whiteboards, breakout areas, and a fully stocked kitchen. ' +
      'Suits informal workshops, birthday celebrations, and team-building sessions.',
    imageUrl:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop',
    suitability: ['workshop', 'party', 'meetup'],
    isAvailable: true,
    maintenancePeriods: [],
  },

  // ── Marcus Osei — vendor-003 ────────────────────────────────────────────────
  {
    id: 'venue-007',
    vendorId: 'vendor-003',
    name: 'St Kilda Beachfront Venue',
    location: 'St Kilda, VIC',
    capacity: 120,
    pricePerHour: 550,
    description:
      'A breathtaking beachfront venue steps from the St Kilda foreshore, ' +
      'with a wrap-around deck and uninterrupted views across Port Phillip Bay. ' +
      'An unforgettable setting for beach weddings, sundowner parties, and coastal retreats.',
    imageUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop',
    suitability: ['wedding', 'party', 'retreat'],
    isAvailable: true,
    maintenancePeriods: [],
  },
  {
    id: 'venue-008',
    vendorId: 'vendor-003',
    name: 'Port Phillip Bay Room',
    location: 'Port Melbourne, VIC',
    capacity: 300,
    pricePerHour: 400,
    description:
      'A sophisticated multi-purpose function room with sweeping Bay views, ' +
      'contemporary décor, and state-of-the-art lighting and sound infrastructure. ' +
      'An excellent choice for corporate functions, charity galas, and networking evenings.',
    imageUrl:
      'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800&auto=format&fit=crop',
    suitability: ['corporate', 'gala', 'networking'],
    isAvailable: true,
    maintenancePeriods: [],
  },
  {
    id: 'venue-009',
    vendorId: 'vendor-003',
    name: 'The Inner Circle Gallery',
    location: 'Carlton, VIC',
    capacity: 60,
    pricePerHour: 200,
    description:
      'An intimate heritage gallery space in Carlton lined with rotating ' +
      'contemporary artworks and warm Edison lighting. ' +
      'A distinctive venue for private exhibitions, book launches, and curated workshop experiences.',
    imageUrl:
      'https://images.unsplash.com/photo-1580136579312-94651dfd596d?w=800&auto=format&fit=crop',
    suitability: ['exhibition', 'workshop', 'launch'],
    isAvailable: true,
    maintenancePeriods: [],
  },
];
