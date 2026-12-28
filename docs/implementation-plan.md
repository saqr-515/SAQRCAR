# SAQRCAR Phase 1 + Dashboard — Implementation Plan

Status: implementation branch plan, written before code changes. Historical record; where it describes a bundled car fallback, current behaviour is database-only cars with loading/empty/error states (see docs/operations.md).
Base: `main` merge commit `bc6469e42c0fa705300e2a533d754742714bddce`.
Production before this phase: https://saqrcar.netlify.app/

## Locked constraints

- Owner/brand: SAQR. Country: Palestine. Currency: ILS / ₪.
- Do not change the storefront design, layout, colours, spacing, images, or section order.
- Existing car prices and catalogue data stay unchanged until edited through the Dashboard.
- No public admin signup, no committed secrets, no external account creation, no paid provisioning, and no production merge in this phase.
- The Dashboard is new, clean, simple, Arabic-first with English toggle, RTL-safe, navy/gold SAQR identity.

## Architecture decision

### Production API

Use one Netlify Function routed at `/api/*` on the same Netlify site. This removes the need for separate backend hosting and complex CORS in production. The frontend defaults to same-origin `/api`; `VITE_API_URL` remains an explicit development override.

Shared production logic lives under `server/` and is called by `netlify/functions/api.mts`.

### Database

Use real PostgreSQL through the `pg` driver. The API reads, in order:

1. `DATABASE_URL` — external Postgres such as Neon or Supabase.
2. `NETLIFY_DB_URL` — Netlify Database connection string when that service is intentionally enabled.

Netlify Database was checked against current Netlify documentation before implementation:

- It is available only on Credit-based plans.
- An active database consumes credits for compute and bandwidth; storage is currently free.
- Installing `@netlify/database` triggers automatic provisioning on deploy.
- Migrations belong in `netlify/database/migrations/` and are applied by deploys when Netlify Database is enabled.
- Deploy Preview database branches can contain a copy of production data, so preview links must be treated as sensitive once real leads exist.

Because the account plan/credits were not confirmed and this phase must not create paid/external resources automatically, this branch does **not** install `@netlify/database`. It ships the migration in Netlify's official path and supports `NETLIFY_DB_URL`, so enabling Netlify Database later is a deliberate account decision rather than a side effect of opening the PR. The same SQL can be applied to an external Postgres database.

### Fallback behaviour

- `GET /api/cars`: return published database cars when the database is configured and reachable. If the database is absent or temporarily unreachable, return the bundled eight-car catalogue with `meta.source = "fallback"` so the storefront never goes blank. A reachable database is authoritative, including an intentionally empty published catalogue.
- Lead writes never fake success. If the database is not configured or the insert fails, booking/service forms receive a clear error and no reference number is issued.
- Admin endpoints require both database configuration and valid admin environment configuration.

## Ordered execution

1. **Plan and inventory** — this file, current `main`, branches, PRs, storefront/API inventory.
2. **Database schema and seed** — cars, bookings, service requests, notifications, admin sessions, audit log, rate limits; seed the current eight cars without changing prices/data.
3. **Server core** — PostgreSQL repository, validation, references, transactions, rate limits, admin password/session security, external notification delivery.
4. **Public API** — health, cars, booking lead, service lead, disabled phone OTP response preserved.
5. **Admin API** — login/logout/me, overview, car CRUD/archive, lead status/notes, notifications read state, audit entries.
6. **Storefront connection** — same-origin API by default, reference number shown after a real saved lead, clear database-not-configured error, no visual redesign.
7. **Dashboard** — `/admin` login, overview, cars, bookings, service requests, notifications; Arabic/English and RTL.
8. **Tests and local preview** — typechecks, builds, API tests with a fake repository, auth/CRUD/lead/notification/validation/fallback coverage, visual check of storefront and admin with local test data only.
9. **Documentation** — README and operations guide: env vars, hash/secret generation, DB options, migrations/seed, notifications, deploy/rollback, limits.
10. **GitHub and Netlify Preview** — one clean branch from current `main`, batched additions/modifications, deletions only if required, PR, checks, Deploy Preview verification. No merge and no production settings change.

## Data model

- `cars`: text ID, full storefront payload JSONB, status (`available`, `reserved`, `sold`, `archived`), published flag, price/installment columns, timestamps.
- `bookings`: reference, car snapshot fields, customer/contact, branch, dates, notes, lead status, admin notes, timestamps.
- `service_requests`: reference, action type, customer/contact, branch, date, notes, lead status, admin notes, timestamps.
- `notifications`: type, title, body, related entity, read state, external delivery status/error/attempts, timestamps.
- `admin_sessions`: hashed session token, username, expiry, revocation, timestamps.
- `audit_log`: admin action, entity, metadata, timestamp.
- `rate_limits`: hashed bucket key, window start, count, updated timestamp.

Lead statuses: `new`, `contacted`, `confirmed`, `completed`, `cancelled`.

## Security rules

- Admin credentials come only from environment variables.
- `ADMIN_PASSWORD_HASH` stores a scrypt hash, never plaintext.
- `ADMIN_SESSION_SECRET` signs the opaque session token; only its SHA-256 hash is stored in the database.
- Session cookie: `HttpOnly`, `Secure` on HTTPS, `SameSite=Strict`, path `/`.
- Admin mutations require the session cookie plus `x-saqrcar-admin: 1` as a CSRF defence-in-depth header.
- Login and public lead writes are rate-limited by hashed client bucket.
- Public forms include a honeypot field and strict validation.
- External notification failure never rolls back a saved lead; the failure is recorded safely without secrets.

## Activation decisions left for Mohammed after PR review

1. Choose Netlify Database (confirm Credit-based plan/credits and intentionally enable/install it) or provide an external Postgres `DATABASE_URL`.
2. Set admin username, generated password hash, and session secret in Netlify environment variables.
3. Optionally configure webhook and/or Resend email notification variables.
4. Review the Deploy Preview, then merge using the protected-`main` bypass from his own GitHub account if still required.
5. After production deploy, verify `/api/health`, `/admin`, one controlled test lead, Dashboard notification, and storefront fallback behaviour.
