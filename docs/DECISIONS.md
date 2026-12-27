# Decision log

The SRS (PPS) and design description (PPA) are not edited.
Decisions that clarify or differ from them are recorded here.

## D-001: Prisma ORM

- **Date:** 2026-12-21
- **Context:** The PPA specifies PostgreSQL but not how the server queries it.
- **Decision:** Use Prisma. Raw SQL only where the ORM is not enough (row locking during registration).

## D-002: JavaScript, single repository

- **Date:** 2026-12-22
- **Context:** Language and folder layout are not specified.
- **Decision:** JavaScript (no TypeScript), one repository with `client/`, `server/`, `docs/`.

## D-003: Server-side sessions

- **Date:** 2026-12-23
- **Context:** PPS/PPA require a session but not a mechanism.
- **Decision:** `express-session` with sessions stored in PostgreSQL (`session` table), not JWT.

## D-004: User list search, filters, pagination

- **Date:** 2026-12-25
- **Context:** PPA Fig. 24 shows them (and column sorting), the PPS/PPA text does not require them.
- **Decision:** Search, filters and pagination are done in the browser. Column sorting is not implemented in this version.

## D-005: Study year range

- **Date:** 2026-12-25
- **Context:** The PPA only requires `study_year > 0`, so any large number is accepted.
- **Decision:** The server and the form accept 1–6. The database constraint stays as in the PPA.

## D-006: Username rules

- **Date:** 2026-12-25
- **Context:** PPS/PPA only require a unique username.
- **Decision:** Only a–z, A–Z, 0–9, dot, underscore and hyphen (no spaces or diacritics). Uniqueness ignores letter case.

## D-007: Deleting an account

- **Date:** 2026-12-26
- **Context:** PPA 5.11 anonymizes the account but says nothing about its upcoming consultations and reservations.
- **Decision:** Not yet started consultations, their reservations and the schedules of a deleted teacher are cancelled. Not yet started reservations of a deleted student are cancelled. Past records stay unchanged.

## D-008: One-time consultation rules and teacher list

- **Date:** 2026-12-26
- **Context:** PPA 5.6 allows today's date even if the time has passed, sets no upper limit for participants and does not say which consultations the teacher's list shows.
- **Decision:** A consultation must start in the future. The participant limit is 1–1000. The teacher's list shows active consultations that have not started yet, nearest first.

## D-009: Editing a consultation

- **Date:** 2026-12-26
- **Context:** PPS 3.1.7 does not list the course among editable fields, PPA 5.7 lists it as an input.
- **Decision:** The course of an existing consultation cannot be changed (PPS). Only consultations that have not started yet can be edited.

## D-010: Which reservations a student sees

- **Date:** 2026-12-26
- **Context:** PPS 3.1.4 lists active reservations but does not say what happens after the consultation has taken place.
- **Decision:** "Mani pieteikumi" shows active reservations of consultations that have not started yet.

## D-011: Schedule dates

- **Date:** 2026-12-26
- **Context:** PPS 3.1.6 limits a schedule to half a year and requires at least one consultation in it.
- **Decision:** The end date is at most 6 months after the start date. A consultation on today's date is created only if its start time has not passed.

## D-012: Editing a whole schedule

- **Date:** 2026-12-27
- **Context:** PPA 5.7 applies schedule changes to the consultations that have not taken place yet, but does not say how a new weekday or period affects them.
- **Decision:** A new weekday moves each upcoming consultation within its week, and reservations are kept; if that day has already passed, the consultation is not moved. Weeks added to the period get new consultations. Consultations in weeks outside the new period are cancelled with their reservations. Cancelled weeks stay cancelled. Individually edited dates are overwritten. The maximum number of participants cannot be lower than the most reservations on one upcoming date. The unchanged start date of a running schedule may be in the past.
