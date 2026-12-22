# Saber

[![CI](https://github.com/saber-intel/saber/actions/workflows/ci.yml/badge.svg)](https://github.com/saber-intel/saber/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Intent-based job matching API: candidates and recruiters swipe, and identities stay hidden until both sides show interest.

**App:** [saber.sreecharandesu.in](https://saber.sreecharandesu.in) · **API:** [saber-api-backend.vercel.app](https://saber-api-backend.vercel.app)

## Layout

| Path | What's in it |
|---|---|
| repo root (`src/`, `api/`, `prisma/`, `scripts/`, `tests/`) | Express + Prisma API: matching, swipes, OAuth sign-in, payments, and the scheduled jobs that refresh recommendations |
| [`recruiter/`](recruiter) | React + Vite admin dashboard for recruiters and analytics |
| [`docs/`](docs) | API notes and architecture |

## Run the API locally

Needs Node.js 18+, PostgreSQL, and Redis.

```bash
cp .env.example .env   # fill DATABASE_URL, JWT_SECRET, OAuth, Redis, etc.
npm install
npx prisma db push
npm run dev            # http://localhost:3000
```

Health check: `GET /health`.

## Stack

Express, TypeScript, Prisma, PostgreSQL (Neon), Redis (Upstash), Passport OAuth (Google / GitHub / LinkedIn), Vercel.

## Run the recruiter dashboard

```bash
cd recruiter && npm install && npm run dev
```

## Tests

```bash
npm test
```

CI runs the matching/scoring unit tests on every push and pull request, and builds `recruiter/` when it changes.

## Docs

API notes and deeper architecture live in [`docs/`](docs/).

## License

MIT
