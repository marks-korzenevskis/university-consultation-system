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
docs/     design decisions
```

## Getting started

Requirements: Node.js 24, PostgreSQL 18.

```bash
# terminal 1
cd server
npm install
npm run dev     # http://localhost:3000

# terminal 2
cd client
npm install
npm run dev     # http://localhost:5173
```
