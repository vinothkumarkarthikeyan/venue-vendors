# Venue Vendors

A full stack venue booking platform with three roles: **hirers** book venues for events, **vendors** manage their venues and bookings, and **admins** run the platform from a separate dashboard.

Built with React + TypeScript, Node.js + Express, SQL Server, and GraphQL, including real-time notifications through GraphQL subscriptions.

> Built as a two-person project for the Full Stack Development course at RMIT University (Semester 1, 2026). Marks: **42/45** for the full stack build and **24/25** for the front-end prototype.

**Live demo:** [Hirer & Vendor app](LINK_HERE) · [Admin dashboard](LINK_HERE)
*(Hosted on free tiers, so the first load can take up to a minute while the servers wake up.)*

**Demo logins:** see [Demo accounts](#demo-accounts).

![Venue Vendors home page](docs/screenshots/home.png)

---

## Features

**Hirers**
- Browse and filter venues by name, location, capacity and suitability (for example wedding, birthday, dinner)
- View available timeslots on a venue grid and book them
- Track bookings and their status, and keep a profile with an avatar

**Vendors**
- Add, edit and delete their own venues
- Block and unblock timeslots (for example during maintenance)
- Review bookings with each hirer's star rating and compliance score, then accept or reject them
- Analytics dashboard with 4 interactive charts (bookings per venue, combined totals, most and least active hirers, utilisation over time) with a time-range toggle

**Admins** (separate app, GraphQL only)
- Assign venues to vendors and manage all venues
- Choose which venues are featured on the hirer home page
- Generate reports (top venues and their busiest time slots, most active hirers) as an infographic, downloadable as PDF
- Push real-time discount alerts that appear instantly on hirer and vendor dashboards (GraphQL subscriptions over WebSockets)

**Security**
- Passwords hashed with bcrypt, JWT authentication, protected routes
- Role-based access, so a hirer cannot reach vendor or admin features
- Validation on both the front end and the back end

---

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    A[Hirer & Vendor app<br/>React + TypeScript]
    B[Admin dashboard<br/>React + TypeScript]
  end
  A -- REST / Axios --> C[REST API<br/>Node + Express + TypeORM]
  B -- GraphQL / Apollo --> D[Admin API<br/>Apollo Server]
  D -. GraphQL subscriptions<br/>WebSocket .-> A
  C --> E[(SQL Server)]
  D --> E
```

| Project | Stack |
|---|---|
| `frontend/` | React 19, TypeScript, Chakra UI, React Router, Axios, Recharts |
| `backend/` | Node.js, Express, TypeORM, bcrypt, JWT |
| `admin-frontend/` | React, TypeScript, Apollo Client, Recharts, html2pdf.js |
| `admin-backend/` | Apollo Server (GraphQL), graphql-ws subscriptions, TypeORM |
| Database | Microsoft SQL Server (5 tables: users, venues, timeslots, bookings, hirer_profiles) |

Entity relationship diagram: [docs/ER-Diagram.pdf](docs/ER-Diagram.pdf)

---

## My role

This was a two-person project with Dineshkumar Suresh. My main contributions (about half of the commits):

- Built most of the hirer and vendor React front end: the Axios API layer, JWT login state, protected routes and routing
- Sign-in, sign-up and profile pages, including the avatar and a live password checklist
- Venue search and detail pages with the timeslot grid and suitability check, plus the booking pages
- Vendor pages: venue management, timeslot blocking, and booking review with ratings and compliance
- The 4 analytics charts, using a container/presenter pattern to keep chart code separate from data logic
- The admin dashboard front end: venue management, reports with charts and PDF export, and the real-time discount banner

Dineshkumar led the REST API and database layer.

---

## Run it locally

**Prerequisites:** Node.js 18+, and a SQL Server database (local, Docker, or Azure SQL).

1. Copy each `.env.example` to `.env` in `backend/`, `admin-backend/`, `frontend/` and `admin-frontend/`, and fill in your own values.
2. Install dependencies in each of the four folders:
   ```bash
   npm install
   ```
3. Seed the database (from `backend/`):
   ```bash
   npm run seed
   ```
4. Start the four services in separate terminals:

| Service | Command | Port |
|---|---|---|
| REST API | `cd backend && npm run dev` | 4000 |
| Admin API | `cd admin-backend && npm run dev` | 5000 |
| Hirer & Vendor app | `cd frontend && npm start` | 3000 |
| Admin dashboard | `cd admin-frontend && PORT=3001 npm start` | 3001 |

---

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Vendor | vendor1@vv.com | Vendor@2024! |
| Hirer | hirer1@vv.com | Hirer@2024! |
| Admin | admin | admin |

These are demo accounts with sample data only.

---

## Screenshots

| Venue search | Vendor analytics |
|---|---|
| ![Venue search](docs/screenshots/venues.png) | ![Vendor analytics](docs/screenshots/analytics.png) |

| Booking review | Admin reports |
|---|---|
| ![Booking review](docs/screenshots/bookings.png) | ![Admin reports](docs/screenshots/admin-reports.png) |

---

## Acknowledgements

- Venue images from [Unsplash](https://unsplash.com/), avatars from [UI Faces](https://uifaces.co/), icons from [Google Material Icons](https://fonts.google.com/icons)
- Sample data generated with Gemini
- Built as coursework for RMIT University's Full Stack Development course
