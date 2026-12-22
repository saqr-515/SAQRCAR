# SAQR Cars Backend API

Backend API for **SAQR Cars** by **mohammad · SAQR** in **Palestine**. Catalogue prices are in **ILS (₪)**.

This backend is suitable for local development and prototype use. It currently stores data in `src/data/db.json`; that JSON store is not a production database.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Default API URL: `http://localhost:5000`

## Commands

```bash
npm run typecheck
npm run build
npm start
npm test
```

Run `npm run build` before `npm start`; the start script executes `dist/server.js`.

## Environment

- `PORT` — API port, default `5000`.
- `CORS_ORIGIN` — explicit frontend origins, comma-separated. `*` is rejected.
- `DB_FILE_PATH` — optional JSON database path, mainly for tests.
- `DATABASE_URL` — optional future Prisma/SQLite path.
- `OTP_PROVIDER` / `JWT_SECRET` — reserved for a future real OTP integration. If `OTP_PROVIDER` is set, a strong `JWT_SECRET` is required at startup. There is no fallback secret.

Never commit a real `.env` file.

## Endpoints

- `GET /health` — health check.
- `GET /api/cars` — list/filter/sort the eight-car catalogue.
- `GET /api/cars/:id` — get one car.
- `POST /api/bookings` — create a booking/inspection request.
- `POST /api/services/inquire` — create a service inquiry.
- `POST /api/auth/login` — currently returns `501 OTP_NOT_CONFIGURED`; phone login is disabled until a real OTP provider is integrated. No user or JWT is created from a phone number alone.

## Data Store and Prisma

The running API uses the JSON file store with serialized, atomic writes. Prisma schema/seed files mirror the same catalogue and payloads for a future migration, but Prisma is not active in the running API yet.

Optional Prisma commands:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```
