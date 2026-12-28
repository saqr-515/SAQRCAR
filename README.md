# SAQR Cars | SAQR للسيارات

A bilingual automotive showroom owned by **mohammad · SAQR** for **Palestine**. Prices and monthly instalments are in **Israeli shekels (ILS / ₪)**.

Production: https://saqrcar.netlify.app/

The storefront design, layout, colours, spacing, and section order are preserved. The Dashboard and production API were added without redesigning the public website.

## Features

- Arabic/English storefront with RTL/LTR and dark/light mode.
- Car catalogue with search, filters, sorting, details, gallery, specifications, and features.
- Same-origin production API at `/api/*` through Netlify Functions.
- PostgreSQL-backed cars, booking leads, service leads, notifications, admin sessions, audit log, and rate limits.
- Protected Dashboard at `/admin` for overview, car management, lead status/notes, and notifications.
- Booking/service reference numbers issued only after a lead is saved.
- Cars are loaded only from the database, with loading, empty, and error/retry states. No bundled cars are shown if the database is unavailable, and lead writes fail clearly instead of pretending to save.
- Dashboard-managed site settings for branches, phone numbers, and the hero availability line, seeded with the previous values.
- Dashboard car image upload (JPEG/PNG/WebP up to 2 MB, stored with the car in PostgreSQL) alongside the image URL option.
- Optional webhook and/or Resend email alerts, with Dashboard notifications as the reliable record.
- Customer phone OTP remains disabled until a real provider is configured.

## Architecture

- Frontend: React 18, TypeScript, Vite, Tailwind CSS, Lucide React.
- Production API: `netlify/functions/api.mts` with shared logic in `server/`.
- Database: PostgreSQL through `DATABASE_URL` or `NETLIFY_DB_URL`.
- Migrations/seed: `netlify/database/migrations/`.
- Dashboard: `src/admin/`, served at `/admin` and intentionally not linked from the storefront.

Production uses same-origin `/api/*` by default and never calls `localhost`. `VITE_API_URL` is only an explicit local-development override. The build checks the production bundle and fails if a localhost API endpoint is present.

## Local checks

```bash
npm install
npm run typecheck
npm run typecheck:server
npm test
npm run build
```

`npm run build` includes the production bundle localhost check.

## Configuration

Server variables are set in Netlify, never committed:

- `DATABASE_URL` or `NETLIFY_DB_URL`
- Temporary Production setup only: `SAQRCAR_AUTO_MIGRATE=true` for one `/api/health` migration request, then remove it and redeploy
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH` (optional if the one-time Dashboard setup below is used)
- Temporary Production setup only: `SAQRCAR_ADMIN_SETUP=true` plus `SAQRCAR_ADMIN_SETUP_TOKEN` (a strong random value you create and keep private) while creating the first Dashboard password, then remove both and redeploy
- `ADMIN_SESSION_SECRET`
- Optional notification variables: `NOTIFICATION_WEBHOOK_URL`, `NOTIFICATION_WEBHOOK_SECRET`, `RESEND_API_KEY`, `NOTIFICATION_EMAIL_FROM`, `NOTIFICATION_EMAIL_TO`

Preferred first-time Dashboard setup: set `SAQRCAR_ADMIN_SETUP=true` and `SAQRCAR_ADMIN_SETUP_TOKEN` (a strong random value you create yourself; never commit or share it) in Netlify Production only, deploy, open `/admin`, enter the setup token and create a password of at least 12 characters, then remove both variables and redeploy. Setup fails closed when the token variable is unset or the submitted token does not match. The server stores only a scrypt hash in PostgreSQL. Setup is unavailable when `ADMIN_PASSWORD_HASH` or a database password already exists.

Alternatively, generate an admin password hash locally:

```bash
npm run admin:hash
```

Apply migrations to an external PostgreSQL database from a shell, or use the temporary Production auto-migration flow documented in [docs/operations.md](docs/operations.md): set `SAQRCAR_AUTO_MIGRATE=true` in Production only, deploy, request `/api/health` once, verify `/api/cars`, then remove the flag and redeploy.

```bash
DATABASE_URL='postgresql://...' npm run db:apply
```

See [docs/operations.md](docs/operations.md) for database choices, Netlify Database credit considerations, Dashboard use, deployment, rollback, and known limits. The ordered implementation record is in [docs/implementation-plan.md](docs/implementation-plan.md).

## Ownership

- Owner / developer: mohammad · SAQR
- Project: SAQR Cars
- Country: Palestine
- Currency: Israeli shekel (ILS / ₪)
- Email: `mohammeddebes71@gmail.com`
