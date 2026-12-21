# THE RANJAN TIMES

HTML + Vercel serverless functions + Neon Postgres.

## Setup
1. Neon: create a project, run `schema.sql` in the SQL editor, copy the connection string.
2. Push this folder to GitHub, import the repo in Vercel.
3. Vercel env vars:
   - `DATABASE_URL`  Neon connection string
   - `JWT_SECRET`    long random string (e.g. `openssl rand -hex 32`)
   - `RESEND_API_KEY`, `MAIL_FROM`  for email codes (resend.com)
4. Create your first admin locally:
   `npm i && DATABASE_URL=... JWT_SECRET=... node scripts/create-admin.js alice 'StrongPass123' alice@example.com`
   (JWT_SECRET must match Vercel's, since email lookups use an HMAC keyed with it.)
5. Deploy. Visit `/login.html`, then `/admin.html`.
