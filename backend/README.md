# Legacy local prototype API

This Express/JSON backend is retained as a local development and reference prototype for SAQR Cars. It is **not** the production API.

Production uses the same-origin Netlify Function at `/api/*`, shared server logic in `../server/`, PostgreSQL, and the protected Dashboard at `/admin`. See `../docs/operations.md`.

Do not use this JSON prototype for production customer leads. Its local data store and in-memory rate limits are not suitable for serverless production traffic.

For local prototype work only:

```bash
npm install
cp .env.example .env
npm run dev
npm test
```

Never commit a real `.env` file.
