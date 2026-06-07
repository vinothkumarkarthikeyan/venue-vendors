[![Open in Visual Studio Code](https://classroom.github.com/assets/open-in-vscode-2e0aaae1b6195c2367325f4f02e2d04e9abb55f0b24a779b69b11b9e10269abc.svg)](https://classroom.github.com/online_ide?assignment_repo_id=23847816&assignment_repo_type=AssignmentRepo)

# Venue Vendors (VV) - Assignment 2

Full-stack venue booking platform for COSC2938 Further Web Programming, RMIT Semester 1 2026.

## Group Details
- **Team Name:** Team 12
- **Prac Class:** Wednesday 6:30 PM (pra01-02-wed-6-30pm)
- **GitHub Repository:** [rmit-fsd-2026-s1/a2-fsd-pra01-02-wed-6-30pm-alex-team-12](https://github.com/rmit-fsd-2026-s1/a2-fsd-pra01-02-wed-6-30pm-alex-team-12)

### Team Members
| Student ID | Student Name |
| :--- | :--- |
| S4083594 | DINESHKUMAR SURESH |
| S4112175 | VINOTH KUMAR KARTHIKEYAN |

## Production Deployment URLs (Render)
| Service | URL |
| :--- | :--- |
| Frontend (Hirer & Vendor) | https://a2-fsd-pra01-02-wed-6-30pm-alex-team-12.onrender.com |
| Backend (REST API) | https://a2-backend-h6lx.onrender.com |
| Admin Frontend | https://a2-admin-frontend-v75a.onrender.com |
| Admin Backend (GraphQL) | https://a2-admin-backend-w93k.onrender.com/graphql |

---

## Project Structure
```
frontend/        React TS - hirer & vendor app (Chakra UI, React Router v6, Axios, Recharts)
backend/         Node + Express + TypeORM - REST API (bcrypt, JWT)
admin-frontend/  React TS - admin dashboard (Apollo Client)
admin-backend/   Apollo Server - GraphQL API + subscriptions (graphql-ws)
```
Database: Cloud MS SQL Server (AWS RDS). Five tables: `users`, `venues`, `timeslots`, `bookings`, `hirer_profiles`.

---

## How to Run Locally

### Prerequisites
- Node.js 18+ and npm
- Network access to the MS SQL Server database

### 1. Environment variables
Create a `.env` in each backend project (copy from the matching `.env.example`).

**`backend/.env`**
```
DB_HOST=dipto-database.cn2ems8y2mfe.ap-southeast-2.rds.amazonaws.com
DB_USER=<your-student-id>
DB_PASS=<your-db-password>
DB_NAME=<your-student-id>
JWT_SECRET=<random-string>
JWT_EXPIRES_IN=7d
PORT=4000
FRONTEND_URL=http://localhost:3000
```
**`admin-backend/.env`** - same DB_* keys plus `PORT=5000`.
**`frontend/.env`**
```
REACT_APP_API_URL=http://localhost:4000/api
REACT_APP_ADMIN_API_URL=http://localhost:5000/graphql
```
**`admin-frontend/.env`**
```
REACT_APP_ADMIN_API_URL=http://localhost:5000/graphql
```

### 2. Install dependencies (in each of the 4 folders)
```
npm install
```

### 3. Seed the database (one time, from backend/)
```
cd backend
npm run seed
```
Expected: `✓ Seeded: 3 vendors, 3 hirers, 9 venues, 378 timeslots`

### 4. Run the four services (4 terminals)
| Service | Command | Port |
| :--- | :--- | :--- |
| Backend | `cd backend && npm run dev` | 4000 |
| Admin Backend | `cd admin-backend && npm run dev` | 5000 |
| Frontend | `cd frontend && npm start` | 3000 |
| Admin Frontend | `cd admin-frontend && set PORT=3001 && npm start` (PowerShell: `$env:PORT=3001; npm start`) | 3001 |

### 5. Production build (verify zero TypeScript errors)
Run `npm run build` in each of the 4 projects.

---

## Test Credentials (from seed)
| Role | Email | Password |
| :--- | :--- | :--- |
| Vendor | vendor1@vv.com | `Vendor@2024!` |
| Hirer | hirer1@vv.com | `Hirer@2024!` |
| Admin | username `admin` | password `admin` |
## Testing Walkthrough

### As a Hirer
1. Sign up with role "Hirer" (or use `hirer1@vv.com` / `Hirer@2024!`).
2. Browse venues, filter by keyword suitability (e.g. "wedding", "tennis").
3. Click a venue → select an available timeslot → submit a booking request.
4. Check "My Bookings" to see the pending status.

### As a Vendor
1. Log in as `vendor1@vv.com` / `Vendor@2024!`.
2. Go to **My Venues** → Add / Edit / Delete a venue.
3. Go to **Bookings** → Accept or Reject a hirer's booking request.
4. Block/unblock timeslots from the venue detail page.
5. Go to **Analytics** → View bar, stacked bar, pie, and line charts. Use the time range buttons (Week / Month / Last Month / All Time).

### As Admin
1. Go to the Admin Frontend URL.
2. Log in with username `admin`, password `admin`.
3. **Manage Venues** → Assign a vendor, toggle Featured, Add/Edit/Delete venues.
4. **Reports** → View Top 3 Popular Venues and Top 3 Active Applicants.
5. Click **"45% Alert"** on a venue → verify the red discount banner appears on both the hirer and vendor dashboards in real time.

---

## References

### Third-Party Libraries
- **React** - https://react.dev/
- **Chakra UI v3** - https://www.chakra-ui.com/
- **React Router v6/v7** - https://reactrouter.com/
- **Axios** - https://axios-http.com/
- **Recharts** (charts) - https://recharts.org/
- **html2pdf.js** (report PDF export) - https://github.com/eKoopmans/html2pdf.js
- **TypeORM** - https://typeorm.io/
- **Apollo Server v3 / Apollo Client** - https://www.apollographql.com/docs/
- **graphql-ws / graphql-subscriptions** (real-time subscriptions) - https://the-guild.dev/graphql/ws
- **bcrypt** - https://github.com/kelektiv/node.bcrypt.js
- **jsonwebtoken** - https://github.com/auth0/node-jsonwebtoken
- **mssql** driver - https://github.com/tediousjs/node-mssql

### Course Materials
- RMIT COSC2938 Week 1–11 lectorial recordings, slides, and practical exercises (used as reference for TypeORM entity setup, JWT auth middleware patterns, and Apollo Server configuration).
- Assignment 1 codebase (the team's own) - used as the front-end starting point.

### Digital Assets (royalty-free)
- Venue images - Unsplash (https://unsplash.com/)
- Avatars - UI Faces (https://uifaces.co/)
- Icons - Google Material Icons (https://fonts.google.com/icons)

### Design & Tooling
- **Stitch** - wireframes & UI prototyping.
- **Apple Human Interface Guidelines** - inspiration for the glassmorphism effects and minimal visual hierarchy.

### Use of Generative AI


- **Gemini** was used **only** to generate dummy/sample data for development and testing - specifically the curated venue list and the seed records (vendors, hirers, venues) in `backend/src/seed.ts`.

No generative AI was used to write the application's source code. All application logic was implemented by the team.
