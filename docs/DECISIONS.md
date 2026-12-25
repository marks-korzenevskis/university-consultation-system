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
