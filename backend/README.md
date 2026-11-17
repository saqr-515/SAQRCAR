# SAQR Cars Backend API

Production-ready backend API for SAQR Automotive showroom.

## Setup & Running

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Copy `.env.example` to `.env` and adjust variables.

3. **Initialize Database & Seed**:
   ```bash
   npm run db:init
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

## Endpoints

- `GET /api/cars` - Get filtered & sorted car listings
- `GET /api/cars/:id` - Get car details
- `POST /api/bookings` - Submit vehicle booking / inspection request
- `POST /api/services/inquire` - Submit service / concierge inquiry
- `POST /api/auth/login` - Phone authentication & JWT token generation
