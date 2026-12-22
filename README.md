# Saber

**Job matching where candidates and recruiters swipe on intent, and names stay hidden until both sides say yes.**

[![CI](https://github.com/saber-intel/saber/actions/workflows/ci.yml/badge.svg)](https://github.com/saber-intel/saber/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## The problem

Hiring starts with names, photos and keyword-filtered resumes. That invites bias, buries good candidates under noise, and wastes recruiters' time on people who aren't interested.

## What Saber does

- Candidates and recruiters each swipe on what they actually want.
- Identities stay hidden. Nobody sees a name or photo until both sides match.
- Recommendations are refreshed on a schedule, so each side sees fresh, relevant matches.

**App:** [saber.sreecharandesu.in](https://saber.sreecharandesu.in) · **API:** [saber-api-backend.vercel.app](https://saber-api-backend.vercel.app)

## How it is built

| Path | What's in it |
|---|---|
| repo root (`src/`, `api/`, `prisma/`, `scripts/`, `tests/`) | Express + Prisma API: matching, swipes, OAuth sign-in, payments, and the scheduled jobs that refresh recommendations |
| [`recruiter/`](recruiter) | React + Vite admin dashboard for recruiters and analytics |
| [`docs/`](docs) | API notes and architecture |

**Stack:** Express, TypeScript, Prisma, PostgreSQL (Neon), Redis (Upstash), Passport OAuth (Google / GitHub / LinkedIn), React, Vite, Vercel.

## Run the API locally

Needs Node.js 18+, PostgreSQL, and Redis.

```bash
cp .env.example .env   # fill DATABASE_URL, JWT_SECRET, OAuth, Redis, etc.
npm install
npx prisma db push
npm run dev            # http://localhost:3000
```

Health check: `GET /health`.

## Run the recruiter dashboard

```bash
cd recruiter && npm install && npm run dev
```

## Tests

```bash
npm test
```

CI runs the matching and scoring unit tests on every push and pull request, and builds `recruiter/` when it changes.

## License

MIT
