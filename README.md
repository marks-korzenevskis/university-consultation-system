# University Consultation System (UKPS)

A web-based system for managing university consultations. Students register for consultations and teachers manage consultation schedules.
Developed as part of an interdisciplinary software development project.

**Status:** in development

## Planned features

- **Student:** browse and filter consultations, register, view and cancel registrations
- **Teacher:** create one-time and recurring consultations, edit and cancel them
- **Administrator:** create, edit and deactivate user accounts

## Tech stack

- Frontend: React (Vite)
- Backend: Node.js, Express, REST API
- Database: PostgreSQL, Prisma ORM

## Project structure

```
client/   React application
server/   Express API
docs/     PPS, PPA and design decisions
```

## Getting started

Requirements: Node.js 24, PostgreSQL 18.

### 1. Database and server

```bash
cd server
npm install
cp .env.example .env    # then set the database password, SEED_PASSWORD and SESSION_SECRET
npm run db:setup        # creates tables, generates the Prisma client, adds demo data
npm run dev             # http://localhost:3000
```

### 2. Client (second terminal)

```bash
cd client
npm install
npm run dev             # http://localhost:5173
```

### Demo users

`admin`, `ilze.kalnina`, `peteris.ozols` (teachers), `janis.berzins`, `anna.liepa` (students).
All use the password from `SEED_PASSWORD`.
