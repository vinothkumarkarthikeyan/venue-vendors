import { User } from '../types';

export const SEED_USERS: User[] = [
  // ── Vendors ────────────────────────────────────────────────────────────────
  {
    id: 'vendor-001',
    email: 'rahul.sharma@venueloft.com.au',
    password: 'Vendor@123!',
    role: 'vendor',
    name: 'Rahul Sharma',
    phone: '0412 345 678',
  },
  {
    id: 'vendor-002',
    email: 'priya.patel@melbvenues.com.au',
    password: 'Vendor@456!',
    role: 'vendor',
    name: 'Priya Patel',
    phone: '0423 456 789',
  },
  {
    id: 'vendor-003',
    email: 'a.kumar@premiumspaces.com.au',
    password: 'Vendor@789!',
    role: 'vendor',
    name: 'Amit Kumar',
    phone: '0434 567 890',
  },

  // ── Hirers ─────────────────────────────────────────────────────────────────
  {
    id: 'hirer-001',
    email: 'sneha.gupta@gmail.com',
    password: 'Hirer@2024!',
    role: 'hirer',
    name: 'Sneha Gupta',
    phone: '0401 111 222',
    credibilityScore: 5,
    // Placeholder Base64 stubs — Phase 3 (UM6) will replace these with real uploads
    licenseDoc: 'data:image/jpeg;base64,PLACEHOLDER_LICENSE',
    insuranceDoc: 'data:application/pdf;base64,PLACEHOLDER_INSURANCE',
    businessRegDoc: 'data:application/pdf;base64,PLACEHOLDER_BUSINESS_REG',
    hasABN: true,
  },
  {
    id: 'hirer-002',
    email: 'r.singh@outlook.com',
    password: 'Hirer@2024!',
    role: 'hirer',
    name: 'Rohan Singh',
    phone: '0402 333 444',
    credibilityScore: 3,
    licenseDoc: 'data:image/jpeg;base64,PLACEHOLDER_LICENSE',
    insuranceDoc: 'data:application/pdf;base64,PLACEHOLDER_INSURANCE',
    hasABN: false,
  },
  {
    id: 'hirer-003',
    email: 'kavita.desai@hotmail.com',
    password: 'Hirer@2024!',
    role: 'hirer',
    name: 'Kavita Desai',
    phone: '0403 555 666',
    credibilityScore: 0,
    hasABN: false,
  },
];
