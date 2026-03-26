# Family Profiling Intelligence Platform

Operational dashboard and interviewer-facing intake system built from the `Family Profiling Form` reference. This MVP focuses on partner/staff-led collection, household 360 visibility, rule-based vulnerability scoring, and spreadsheet-compatible import/export.

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Prisma schema targeting PostgreSQL
- Auth.js credentials-based demo access
- BullMQ/Redis queue bootstrap
- SheetJS workbook generation and validation

## Demo Credentials

- `admin@paraya.local` / `admin123`
- `manager@paraya.local` / `manager123`
- `encoder@dyci.local` / `encoder123`
- `analyst@paraya.local` / `analyst123`

`ANALYST` mode masks direct household identifiers. `PARTNER_ENCODER` can validate workbook uploads but the UI blocks dataset export.

## Implemented Surfaces

- Executive overview dashboard with KPI cards, queue summary, data quality watchlist, and prioritized households
- Household registry with filtering and risk/status visibility
- Household 360 detail page with roster, risk domains, assistance history, referrals, and follow-ups
- Multi-section intake flow with autosave, progress tracking, and consent-gated submission
- Spreadsheet exchange center with:
  - template download
  - workbook export
  - CSV export
  - workbook/CSV validation
- Auth.js demo sign-in
- Prisma schema for the target production data model

## Run Locally

1. Copy environment variables if needed:

```bash
cp .env.example .env
```

2. Start the app:

```bash
npm install
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Useful Commands

```bash
npm run lint
npm run build
npm run prisma:generate
npm run db:push
npm run db:studio
```

## Notes

- The current UI uses seeded mock household records in [`src/lib/mock-data.ts`](./src/lib/mock-data.ts) so the dashboard is immediately navigable.
- Prisma is generated and the schema is ready for a PostgreSQL-backed persistence layer, but this MVP does not yet write household records to the database.
- Redis/BullMQ is scaffolded through [`src/lib/queue.ts`](./src/lib/queue.ts) and activates when `REDIS_URL` is present.
