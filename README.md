# ChordBook

Full-stack song and chord manager built with **Strapi v4** (REST, SQLite) and **Next.js 14 App Router**. The backend exposes secure endpoints with ownership policies, custom `/api/my/songs` filtering, seed data, and CORS tuned for the frontend. The frontend provides SSR song browsing, authenticated dashboards, chord-aware editing with transpose helpers, and Tailwind-powered theming.

## Tech Highlights
- **Strapi backend**: Songs, Artists, Albums, Genres, Chords collections; lifecycle + policy enforcing per-user ownership; REST-only configuration; CORS/security hardening; seed script for demo data.
- **Next.js frontend**: App Router + TypeScript, Tailwind, dark/light theme toggle, cookie-based Strapi JWT auth, protected `/me` view, editors at `/editor/new` and `/editor/[id]`, markdown lyrics with chord transpose utilities.
- **Dev tooling**: Shared `.env` templates, PM2 ecosystem configs (Prompt #10), run helper script, lint/typecheck-ready frontend, standalone Next build for deployment.

## Repository Layout
```
chordbook-backend/   # Strapi project
chordbook-frontend/  # Next.js project
run.sh               # helper script to boot both dev servers
README.md            # this file
```

## Prerequisites
- Node.js 18+ and npm
- SQLite (bundled with Strapi defaults)
- Recommended: separate terminals if not using `run.sh`

## Environment
Update `.env` files before running:
- `chordbook-backend/.env` or `.env.example`
- `chordbook-frontend/.env.local`

## Quick Start
```bash
./run.sh
```
The script installs dependencies (if needed), starts Strapi (`npm run develop`) in the background, and then launches the Next.js dev server on port 3000. Press `Ctrl+C` to stop; the script will terminate the backend process.

## Manual Workflow
1. **Backend**
   ```bash
   cd chordbook-backend
   npm install
   npm run develop      # dev mode with auto-reload
   # npm run build && npm run start  # production build
   ```
2. **Frontend**
   ```bash
   cd chordbook-frontend
   npm install
   npm run dev          # Next.js dev server
   # npm run build && npm run start  # production build
   ```

## Testing & Linting
- Backend: use Strapi’s CLI (`npm run test` if configured) or custom tests.
- Frontend:
  ```bash
  cd chordbook-frontend
  npm run lint
  npm run typecheck
  npm run build
  ```

## Deployment Notes
Refer to **Prompt #10** instructions (included earlier) for PM2, Nginx, SSL, and environment hardening. Key points:
- Backend served on port 1337 via PM2 (`ecosystem.config.js`).
- Frontend built with `next build` (standalone) and served on port 3000 via PM2.
- Nginx reverse proxy terminates SSL (Certbot-managed) and routes `/` to the frontend, `/api` & `/uploads` to Strapi.
- Ensure `PUBLIC_URL`, `CORS_ORIGIN`, and `.env.production` variables use your domain.

## Seed Data
Run once to populate demo user/content:
```bash
cd chordbook-backend
npm run seed
```
Creates genres (Rock/Pop/Folk), Example Artist/Album, demo song, and `demo@chordbook.dev / password123` user.

## Auth & Editors
- Login at `/login` (frontend) → sets `strapi_jwt` cookie via `/api/auth/login` proxy.
- Protected endpoints: `/api/my/songs`, `/me`, `/editor/*` rely on JWT + Strapi policies.
- Editors support chord transpose buttons and REST saves through Next API routes proxied to Strapi.

## Theme & UI
- Tailwind-based styling with dynamic theme toggle (localStorage + `document.documentElement.classList`).
- Components: `Toolbar`, `SongCard`, `ChordBadge`, `ThemeToggle`, `LogoutButton`.
- Responsive layout with SSR lists/detail pages.

## Support
- For Strapi issues: `chordbook-backend` repo docs.
- For Next.js frontend: `chordbook-frontend` docs or `npm run lint/typecheck/build`.
- Deployment questions: revisit the PM2/Nginx instructions included above.

Happy hacking! 🎸
