# SAQRCAR Operations Guide

This guide covers the production API, Dashboard, database, notifications, deployment, and rollback for SAQR Cars in Palestine. Prices are in ILS (₪).

## Architecture

- Storefront: React/Vite single-page application.
- Production API: Netlify Function at same-origin `/api/*`.
- Dashboard: `/admin` in the same application. It is not linked from the public storefront.
- Database: PostgreSQL accessed with the `pg` driver.
- Migrations and initial catalogue seed: `netlify/database/migrations/`.
- Lead notifications: always stored in the `notifications` table and shown in the Dashboard. Webhook/email delivery is optional.

The production frontend calls `/api/*` on the same Netlify origin by default. It does not call `localhost`. `VITE_API_URL` is only for explicit local development against a separate API server. The production build runs a bundle check that fails if a localhost API endpoint is present.

## Environment variables

Set server variables in Netlify project environment variables. Never commit real values.

### Database — choose one

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | External PostgreSQL connection string, for example Neon or Supabase. Takes priority. |
| `NETLIFY_DB_URL` | Netlify Database connection string when Netlify Database has been intentionally enabled for the project. |
| `SAQRCAR_AUTO_MIGRATE` | Temporary Production-only setup flag. Set to `true` only for the one health-check request that applies/verifies the stored Phase 1 migration, then remove it and redeploy. |

Netlify Database is available only on Credit-based plans and an active database consumes credits for compute and bandwidth. This repository intentionally does not install `@netlify/database`, because installing that package triggers automatic provisioning on deploy. Enable it only after confirming the plan and credit usage. Once enabled, Netlify applies SQL files in `netlify/database/migrations/` during deploys.

For an external PostgreSQL database, apply the same migrations with:

```bash
DATABASE_URL='postgresql://...' npm run db:apply
```

Use a pooled connection string for the Function runtime when the provider offers one. Keep direct/admin connection strings out of the repository.

### Admin access — required for Dashboard

| Variable | Purpose |
| --- | --- |
| `ADMIN_USERNAME` | Dashboard username. There is no public signup. |
| `ADMIN_PASSWORD_HASH` | Optional scrypt hash generated locally. If set, it takes priority over the database setup password. Never store the plaintext password. |
| `SAQRCAR_ADMIN_SETUP` | Temporary Production-only flag. Set to `true` only while creating the first Dashboard password in `/admin`, then remove it and redeploy. |
| `SAQRCAR_ADMIN_SETUP_TOKEN` | Temporary Production-only secret required for first-password setup. Create a strong random value yourself, enter it in the `/admin` setup form, then remove it and redeploy. Setup fails closed when it is unset. Never commit or share the value. |
| `ADMIN_SESSION_SECRET` | Random secret of at least 32 characters used to sign session tokens. |

### One-time Dashboard password setup

Use this when `ADMIN_USERNAME` and `ADMIN_SESSION_SECRET` are set but `ADMIN_PASSWORD_HASH` is not:

1. In Netlify, set `SAQRCAR_ADMIN_SETUP=true` and `SAQRCAR_ADMIN_SETUP_TOKEN` (a strong random value you create yourself) for the **Production** context only.
2. Merge/deploy Production.
3. Open `/admin` over HTTPS, enter the setup token, and create a password of at least 12 characters by entering it twice. The server stores only a scrypt hash in the `admin_settings` PostgreSQL table and signs the admin in.
4. Remove `SAQRCAR_ADMIN_SETUP` and `SAQRCAR_ADMIN_SETUP_TOKEN` from Netlify and redeploy Production.
5. Sign out and sign in again with `ADMIN_USERNAME` and the new password to verify login after the flag is removed. Confirm `/api/health` reports `"adminConfigured": true`.

Setup is rate-limited, requires the Dashboard CSRF header, and requires the submitted setup token to match `SAQRCAR_ADMIN_SETUP_TOKEN`. It is disabled unless the flag is exactly `true`, and fails closed when the token variable is unset. It cannot run when `ADMIN_PASSWORD_HASH` is set or when a database password hash already exists, so it cannot reset an existing password. The `admin_settings` table is created idempotently by the setup/login/health path and is also included as a migration file; creating it does not re-seed cars or modify leads.

Alternatively, generate the password hash locally:

```bash
npm run admin:hash
```

Generate a session secret locally with a password manager or:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

If using the local hash route, paste only the resulting hash and secret into Netlify environment variables. Rotating `ADMIN_SESSION_SECRET` invalidates existing Dashboard sessions.

### Optional external notifications

Dashboard notifications work without these variables. Configure either or both:

| Variable | Purpose |
| --- | --- |
| `NOTIFICATION_WEBHOOK_URL` | HTTPS endpoint that receives a JSON POST for each new lead. |
| `NOTIFICATION_WEBHOOK_SECRET` | Optional bearer token sent to the webhook. |
| `RESEND_API_KEY` | Resend API key for email delivery. |
| `NOTIFICATION_EMAIL_FROM` | Verified sender address/domain in Resend. |
| `NOTIFICATION_EMAIL_TO` | Recipient email for new lead alerts. |

External delivery failure does not delete or roll back the saved lead. The Dashboard notification records `sent`, `failed`, or `skipped` plus a safe error message.

### Frontend override — local only

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Optional local API base URL. Leave unset in Netlify production and Deploy Previews. |

Do not set `VITE_API_URL` to a localhost address in Netlify. The build bundle check will fail if a localhost endpoint reaches the production bundle.

## Database setup

1. Choose Netlify Database or an external PostgreSQL provider.
2. Confirm plan, credits, backups, and data-retention expectations before enabling a paid/credit-consuming database.
3. For external Postgres, either run `npm run db:apply` once with `DATABASE_URL` set in the shell, or use the temporary auto-migration flow below after the production deploy.
4. For Netlify Database, intentionally enable/install it according to Netlify's current documentation, then deploy so the migration in `netlify/database/migrations/` is applied.
5. Set `ADMIN_USERNAME` and `ADMIN_SESSION_SECRET`, plus either `ADMIN_PASSWORD_HASH` or the temporary `SAQRCAR_ADMIN_SETUP=true` flag and `SAQRCAR_ADMIN_SETUP_TOKEN` secret in Production for first-time password creation.
6. Deploy and check `GET /api/health`. After password setup it should report `"database": "connected"` and `"adminConfigured": true` without exposing secrets.
7. Open `/admin`, create the password if using setup, remove the setup flag and redeploy, sign in, confirm the eight seeded cars, then submit one controlled test booking from the storefront and verify the reference, Dashboard lead, and notification.
8. Delete or cancel the controlled test lead according to the business record policy.

The seed inserts the current eight cars only when their IDs do not already exist. Re-running the migration does not overwrite later Dashboard price or content edits.

### Temporary auto-migration for an external database

Use this only when the external database exists but the stored migration has not been applied reliably:

1. In Netlify, set `SAQRCAR_AUTO_MIGRATE=true` for the **Production** context only, before or at merge time. Confirm `DATABASE_URL` is also Production-only and `VITE_API_URL` is unset.
2. Merge/deploy Production.
3. Request `GET /api/health` once. The Function reads the migration SQL bundled from `netlify/database/migrations/20261222082000_saqrcar_phase1.sql`; it does not accept SQL or setup data from the request.
4. The health response should report `"database": "connected"` and `"migration": "applied"` or `"already_current"`. It never returns the connection string or other secrets.
5. Request `GET /api/cars` and confirm `meta.source` is `"database"`, there are eight cars, and the names/prices match the catalogue.
6. Remove `SAQRCAR_AUTO_MIGRATE` from Netlify and redeploy Production. Confirm `/api/health` then reports `"migration": "disabled"`.

Auto-migration is disabled unless the flag is exactly `true`. It runs in one transaction under an advisory lock. If an existing target table has an unexpected column shape, every existing target table is renamed to a timestamped `legacy_auto_migrate_*` name before the stored migration is applied; no table or row is deleted automatically. If the schema is already current, it makes no schema or seed changes. If only a non-car table is missing, it applies the schema portion without re-seeding cars. Legacy tables remain for manual review and are not removed by the application.

## Dashboard

Open `/admin` directly. Features:

- Overview counts and recent leads.
- Car create/edit/delete, archive status, publish toggle, price/installment, bilingual content, image upload or URL, gallery URLs, features, and specs JSON.
- Site settings: branches, phone numbers, and the hero availability line. Defaults match the previous hard-coded values and are seeded on first use; edits are stored in the `site_settings` table.
- Booking and service lead lists.
- Lead status: `new`, `contacted`, `confirmed`, `completed`, `cancelled`.
- Admin notes per lead.
- Notifications with read/unread state and external delivery status.
- Arabic/English toggle with RTL/LTR layout.

The main car image can be uploaded as a JPEG, PNG, or WebP file up to 2 MB and is stored with the car in PostgreSQL as a data URL; an image URL can still be used instead. Customer phone OTP remains disabled and returns `501 OTP_NOT_CONFIGURED`; it is separate from admin login.

## API summary

Public:

- `GET /api/health`
- `GET /api/settings`
- `GET /api/cars`
- `GET /api/cars/:id`
- `POST /api/bookings`
- `POST /api/services/inquire`
- `POST /api/auth/login` — disabled OTP, returns 501.

Admin, session cookie required:

- `GET /api/admin/setup-status`
- `POST /api/admin/setup` — one-time first-password creation, only while `SAQRCAR_ADMIN_SETUP=true` and with a matching `SAQRCAR_ADMIN_SETUP_TOKEN`
- `GET|PUT /api/admin/settings`
- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/me`
- `GET /api/admin/overview`
- `GET|POST /api/admin/cars`
- `PUT|DELETE /api/admin/cars/:id`
- `GET /api/admin/bookings`
- `PATCH /api/admin/bookings/:id`
- `GET /api/admin/services`
- `PATCH /api/admin/services/:id`
- `GET /api/admin/notifications`
- `PATCH /api/admin/notifications/:id/read`
- `POST /api/admin/notifications/read-all`

Cars are served only from the database. If it is absent, `GET /api/cars` fails with `503 DATABASE_NOT_CONFIGURED`; if it is unreachable, it fails with `503 DATABASE_UNAVAILABLE`, and the storefront shows an error state with retry instead of stale cars. `GET /api/settings` returns Dashboard settings, or the seeded label defaults when the database is unavailable. Booking/service writes fail with `503 DATABASE_NOT_CONFIGURED`; they never return a false success or reference.

## Local development and checks

```bash
npm install
npm run typecheck
npm run typecheck:server
npm test
npm run build
npm run check:bundle
```

`npm run build` already runs the bundle check. For a full local Function/database preview, use Netlify CLI or point `DATABASE_URL` at a disposable local/test PostgreSQL database and apply migrations there. Never test against production customer data.

## Deploy and rollback

1. Review the pull request and Deploy Preview.
2. Confirm no `VITE_API_URL` localhost override exists in Netlify.
3. Confirm database and admin variables are set for the intended deploy context. If auto-migration is needed, set `SAQRCAR_AUTO_MIGRATE=true` for Production only before or at merge time. If first-time Dashboard password setup is needed, set `SAQRCAR_ADMIN_SETUP=true` and `SAQRCAR_ADMIN_SETUP_TOKEN` for Production only.
4. Merge to `main` only after review. Netlify then publishes production from `main`.
5. Request `/api/health` once, verify the migration status and `/api/cars`, then remove `SAQRCAR_AUTO_MIGRATE` and redeploy before the controlled lead test. After creating the Dashboard password, remove `SAQRCAR_ADMIN_SETUP` and `SAQRCAR_ADMIN_SETUP_TOKEN`, redeploy, and verify login again.
6. Verify the storefront, `/admin`, car catalogue source, and one controlled lead.
7. Monitor Function logs and database usage/credits after launch.

Rollback options:

- Republish the previous known-good Netlify deploy for a frontend/API rollback.
- Revert the merge commit through a new pull request if code must return to the previous state.
- Database migrations in this phase are additive. Do not drop lead/notification tables during rollback; export or back up customer leads first.
- If admin access is compromised, set/rotate `ADMIN_PASSWORD_HASH` (it overrides the database password) and rotate `ADMIN_SESSION_SECRET`, then redeploy.

## Known limits in this phase

- Uploaded car images are stored in PostgreSQL as data URLs (JPEG/PNG/WebP, up to 2 MB each); there is no separate media library or image resizing.
- No customer accounts or real OTP provider.
- No payment, deposit, financing approval, or calendar double-booking prevention.
- External notifications are best-effort after the lead is saved; Dashboard notifications are the reliable record.
- Deploy Preview links are public. If Netlify Database previews copy production data, treat preview links as sensitive and do not share them publicly.
- Real inventory, photos, privacy/terms review, custom domain, analytics, and monitoring remain business/operations tasks. Branch and phone details are maintained in Dashboard site settings.
