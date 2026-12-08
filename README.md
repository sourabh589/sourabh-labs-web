# Sourabh Labs — Full-Stack Developer Portfolio

Personal software lab and release hub for **Sourabh Samaddar** — showcasing Android apps, upcoming Windows apps, verified APK/EXE downloads (Cloudflare R2 + GitHub Releases), interactive roadmap with upvoting, and a protected matte-glass Admin Panel.

## Tech Stack
- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS (*Olive Garden Feast* palette + Matte Glassmorphism) + Framer Motion
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **Auth:** Auth.js v5 (Credentials + Argon2id + optional TOTP 2FA)
- **Storage & Releases:** Cloudflare R2 (presigned URLs) + GitHub REST API (Octokit)
- **Protection & Email:** Upstash Redis rate limiting, Cloudflare Turnstile, Resend

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your credentials (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `ENCRYPTION_KEY`, R2, GitHub PAT, Resend, Upstash, Turnstile).
3. Run database migrations and seed initial data (admin account, MUSE Music, Sourabh PC Remote, and planned Windows Desktop Suite):
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` for the public site and `http://localhost:3000/admin` for the admin console.

## REST API Overview
- `GET /api/apps` · `POST /api/apps` (Admin) — List or create apps
- `PATCH /api/apps/[id]` · `DELETE /api/apps/[id]` (Admin) — Update or delete app
- `POST /api/uploads/presign` (Admin) — Issue short-lived R2 signed upload URL
- `POST /api/uploads/complete` (Admin) — Finalize version, save SHA-256, sync to GitHub Release
- `GET /api/download/[fileId]?source=storage|github` — Privacy-safe tracked download redirect
- `POST /api/github/sync` (Admin) — Refresh cached repo stars, forks, and latest release tags
- `GET /api/roadmap` · `POST /api/roadmap` (Admin) · `POST /api/roadmap/[id]/vote` — Roadmap & upvoting
- `POST /api/contact` · `PATCH/DELETE /api/messages/[id]` · `POST /api/messages/[id]/reply` — Contact & replies
- `GET /api/settings` · `PUT /api/settings` (Admin) — Site settings & SEO defaults

## Testing
```bash
npm test          # Vitest unit tests
npm run test:e2e  # Playwright end-to-end tests
```

## Production Deployment (Vercel + Neon + R2)
1. Push repository to GitHub.
2. Create a Neon PostgreSQL database and run `npx prisma migrate deploy && npm run db:seed`.
3. Create a private Cloudflare R2 bucket (`sourabh-labs-releases`) and add a CORS rule allowing `PUT`/`GET` from your custom domain.
4. Generate a fine-grained GitHub PAT with `Contents: Read and write` and `Metadata: Read-only` on your app repos.
5. Configure Resend (domain DNS), Cloudflare Turnstile, and Upstash Redis.
6. Import the repo into Vercel, add all `.env.example` variables, set build command to `npm run build`, and connect your custom domain.
