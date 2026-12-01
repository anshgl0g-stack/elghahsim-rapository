# elghashim ML Learn

Interactive Machine Learning learning platform.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: Neon PostgreSQL (persistent users/progress)
- Auth: username/password + optional Google OAuth

## Setup
1. `npm install`
2. Create `.env` with `DATABASE_URL`, `SESSION_SECRET`, optional Google OAuth vars.
3. `npm run dev` for local dev, or `npm run build && npm start` for production.

## Vercel
- `vercel.json` routes `/api/*` and `/auth/*` to `api/index.js`.
- Set env vars in Vercel: `DATABASE_URL`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `NODE_ENV=production`.

## Admin
- Secret admin panel at `#/admin` for user `elghashim` (or role admin). Shows registered users and IP/visit logs.
