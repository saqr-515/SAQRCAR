# SAQR Cars | SAQR للسيارات 🚗

A bilingual automotive showroom web application owned by **mohammad · SAQR**, built for **Palestine**. All displayed prices and monthly instalments are in **Israeli shekels (ILS / ₪)**; the existing numeric catalogue values were kept unchanged when the currency identity was corrected.

The visual design, layout, colours, spacing and section order are intentionally preserved. Recent work focused on internal correctness, security, API integration and identity/data consistency.

---

## Key Features

- **Bilingual Arabic / English UI** with RTL/LTR switching.
- **Dark and light mode** with persisted preference.
- **Car catalogue** with search, filters and sorting.
- **Car details modal** with gallery, grouped specifications and features.
- **Booking and service request forms** connected to the backend API.
- **Bundled catalogue fallback**: if the API is unavailable, the frontend keeps showing the same eight bundled cars instead of an empty page.
- **About, Terms and Privacy modals** with keyboard Escape/focus handling.
- **Palestine identity**: SAQR ownership, Palestinian branches/cities in the catalogue and forms, and ILS (₪) pricing.

---

## Tech Stack

### Frontend

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Lucide React

### Backend

- Express + TypeScript
- Zod validation
- Helmet, explicit-origin CORS and rate limiting
- JSON file store for development/prototype use
- Optional Prisma/SQLite schema and seed prepared for a future database migration; Prisma is **not** the running production database yet

---

## Running Locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

The API runs on `http://localhost:5000` by default.

Useful backend commands:

```bash
npm run typecheck
npm run build
npm start
npm test
```

`npm start` runs the compiled `dist/server.js`. Run `npm run build` first.

### 2. Frontend

From the repository root:

```bash
npm install
cp .env.example .env
npm run dev
```

The frontend reads the API base URL from `VITE_API_URL`. If it is omitted, it uses `http://localhost:5000`. If the API cannot be reached, the bundled eight-car catalogue remains visible, while booking/service submissions show an error instead of a false success message.

Frontend checks:

```bash
npm run typecheck
npm run build
```

---

## Environment and Security Notes

- Never commit a real `.env` file. Only `.env.example` files belong in Git.
- `CORS_ORIGIN` must list explicit frontend origins, comma-separated. `*` is rejected because credentials are enabled.
- Phone/OTP login is currently disabled: `POST /api/auth/login` validates the phone number and returns `501 OTP_NOT_CONFIGURED`. It does not create a user, send a code, or issue a JWT.
- There is no fallback JWT secret. If a real OTP provider is integrated later, `JWT_SECRET` must be configured as a long random secret in the host environment.
- The JSON database writer serializes updates and writes atomically, but it remains a development/prototype store. Use a real database before handling production customer data at scale.

---

## Optional Prisma Path

The Prisma schema and seed mirror the same eight-car SAQR catalogue and the booking/service payloads. They are prepared for a future migration and are not used by the running API today.

```bash
cd backend
npm run db:generate
npm run db:push
npm run db:seed
```

These commands require `DATABASE_URL` and network access for Prisma engine installation during dependency setup.

---

## Ownership

- **Owner / developer:** mohammad · SAQR
- **Project:** SAQR Cars
- **Country:** Palestine
- **Currency:** Israeli shekel (ILS / ₪)
- **Email:** `mohammeddebes71@gmail.com`
