# Family Profiling Intelligence Platform

Operational dashboard and interviewer-facing intake system built from the `Family Profiling Form` reference. This MVP focuses on partner/staff-led collection, household 360 visibility, rule-based vulnerability scoring, and spreadsheet-compatible import/export.

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Prisma schema targeting MySQL for Laragon local development
- Auth.js credentials-based local access
- BullMQ/Redis queue bootstrap
- SheetJS workbook generation and validation

## Local Credentials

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
- Auth.js local sign-in backed by the seeded database
- Prisma schema for the operational data model

## Run Locally

1. Copy environment variables if needed:

```bash
cp .env.example .env
```

2. Start the app:

```bash
npm install
npm run prisma:generate
npm run db:push
npm run db:seed
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Laragon Development

This project is configured for local Laragon development on this machine:

- MySQL database: `family_profiling_platform`
- Local app URL: [http://family-profiling-platform.test](http://family-profiling-platform.test)
- Next.js dev server target: `127.0.0.1:3000`

Use this command while Laragon Apache and MySQL are running:

```bash
npm run dev:laragon
```

Apache proxies the `.test` domain to the Next.js dev server, so you browse the app through the Laragon URL instead of the raw port.

## Useful Commands

```bash
npm run lint
npm run build
npm run prisma:generate
npm run db:push
npm run db:seed
npm run db:studio
npm run dev:laragon
```

## Notes

- The local runtime now reads and writes through Prisma/MySQL. [`src/lib/mock-data.ts`](./src/lib/mock-data.ts) is only used as the seed source for [`prisma/seed.ts`](./prisma/seed.ts).
- Prisma is generated and the local dev schema is configured for Laragon MySQL. The original PostgreSQL-oriented schema was preserved at [`prisma/schema.postgresql.prisma`](./prisma/schema.postgresql.prisma).
- The intake flow now creates real `households`, `household_profiles`, members, consent records, audit logs, and vulnerability flags in the local database.
- Redis/BullMQ is scaffolded through [`src/lib/queue.ts`](./src/lib/queue.ts) and activates when `REDIS_URL` is present.
